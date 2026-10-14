"""
Flask API for the Pothole Detection and Reporting System.

Routes:
    GET    /api/health              -> service + DB + model status
    POST   /api/detect              -> run YOLOv8 on an uploaded image
    POST   /api/reports             -> create a report
    GET    /api/reports             -> list all reports
    GET    /api/reports/<id>        -> get one report
    PATCH  /api/reports/<id>        -> update status (Pending/Under Review/Fixed)
    DELETE /api/reports/<id>        -> delete a report
    GET    /api/stats               -> aggregate stats for the dashboard
    GET    /uploads/<filename>      -> serve original uploaded images
    GET    /results/<filename>      -> serve YOLOv8-annotated images
"""
import os
import uuid
from datetime import datetime, timedelta, timezone

from bson import ObjectId
from bson.errors import InvalidId
from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
from werkzeug.utils import secure_filename

import config
import detect
from database import check_connection, reports_collection
from models import ValidationError, build_report, serialize_report, validate_status

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = config.MAX_CONTENT_LENGTH
CORS(app, origins=config.CORS_ORIGINS)


def _allowed_file(filename):
    return "." in filename and filename.rsplit(".", 1)[1].lower() in config.ALLOWED_EXTENSIONS


def _save_upload(file_storage):
    ext = file_storage.filename.rsplit(".", 1)[1].lower()
    filename = secure_filename(f"{uuid.uuid4().hex}.{ext}")
    path = os.path.join(config.UPLOAD_DIR, filename)
    file_storage.save(path)
    return filename, path


# ---------------------------------------------------------------- health --
@app.get("/api/health")
def health():
    return jsonify({
        "status": "ok",
        "database_connected": check_connection(),
        "model_loaded": not detect.is_demo_mode(),
        "demo_mode": detect.is_demo_mode(),
    })


# -------------------------------------------------------------- detect --
@app.post("/api/detect")
def detect_potholes():
    if "image" not in request.files:
        return jsonify({"error": "No image file provided (expected field 'image')"}), 400

    file = request.files["image"]
    if file.filename == "" or not _allowed_file(file.filename):
        return jsonify({"error": "Please upload a PNG, JPG, or WEBP image"}), 400

    filename, path = _save_upload(file)
    try:
        result = detect.run_detection(path)
    except Exception as exc:  # noqa: BLE001
        return jsonify({"error": f"Detection failed: {exc}"}), 500

    return jsonify({
        "original_image": f"/uploads/{filename}",
        "processed_image": f"/results/{result['processed_image']}",
        "potholes": result["potholes"],
        "count": result["count"],
        "confidence": result["confidence"],
        "time_seconds": result["time_seconds"],
        "demo_mode": result["demo_mode"],
    })


# -------------------------------------------------------------- reports --
@app.post("/api/reports")
def create_report():
    payload = request.form.to_dict()
    image_path = payload.pop("processed_image", None) or payload.pop("original_image", None)

    # A fresh image can also be attached directly to the report submission.
    if "image" in request.files and request.files["image"].filename:
        filename, _ = _save_upload(request.files["image"])
        image_path = f"/uploads/{filename}"

    try:
        doc = build_report(payload, image_path)
    except ValidationError as exc:
        return jsonify({"error": str(exc)}), 400

    result = reports_collection().insert_one(doc)
    doc["_id"] = result.inserted_id
    return jsonify(serialize_report(doc)), 201


@app.get("/api/reports")
def list_reports():
    status = request.args.get("status")
    query = {"status": status} if status else {}
    docs = reports_collection().find(query).sort("created_at", -1)
    return jsonify([serialize_report(d) for d in docs])


@app.get("/api/reports/<report_id>")
def get_report(report_id):
    try:
        doc = reports_collection().find_one({"_id": ObjectId(report_id)})
    except InvalidId:
        return jsonify({"error": "Invalid report id"}), 400
    if not doc:
        return jsonify({"error": "Report not found"}), 404
    return jsonify(serialize_report(doc))


@app.patch("/api/reports/<report_id>")
def update_report(report_id):
    payload = request.get_json(silent=True) or {}
    if "status" not in payload:
        return jsonify({"error": "Provide 'status' to update"}), 400
    try:
        status = validate_status(payload["status"])
    except ValidationError as exc:
        return jsonify({"error": str(exc)}), 400

    try:
        oid = ObjectId(report_id)
    except InvalidId:
        return jsonify({"error": "Invalid report id"}), 400

    result = reports_collection().find_one_and_update(
        {"_id": oid}, {"$set": {"status": status}}, return_document=True
    )
    if not result:
        return jsonify({"error": "Report not found"}), 404
    return jsonify(serialize_report(result))


@app.delete("/api/reports/<report_id>")
def delete_report(report_id):
    try:
        oid = ObjectId(report_id)
    except InvalidId:
        return jsonify({"error": "Invalid report id"}), 400
    result = reports_collection().delete_one({"_id": oid})
    if result.deleted_count == 0:
        return jsonify({"error": "Report not found"}), 404
    return jsonify({"deleted": True})


# ---------------------------------------------------------------- stats --
@app.get("/api/stats")
def stats():
    col = reports_collection()

    by_status = {row["_id"]: row["count"] for row in col.aggregate([
        {"$group": {"_id": "$status", "count": {"$sum": 1}}}
    ])}

    by_severity = {row["_id"]: row["count"] for row in col.aggregate([
        {"$group": {"_id": "$severity", "count": {"$sum": 1}}}
    ])}

    by_location = list(col.aggregate([
        {"$group": {"_id": "$location", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
        {"$limit": 10},
    ]))

    six_months_ago = datetime.now(timezone.utc) - timedelta(days=180)
    by_month = list(col.aggregate([
        {"$match": {"created_at": {"$gte": six_months_ago}}},
        {"$group": {
            "_id": {"year": {"$year": "$created_at"}, "month": {"$month": "$created_at"}},
            "count": {"$sum": 1},
        }},
        {"$sort": {"_id.year": 1, "_id.month": 1}},
    ]))

    return jsonify({
        "total": col.count_documents({}),
        "pending": by_status.get("Pending", 0),
        "under_review": by_status.get("Under Review", 0),
        "fixed": by_status.get("Fixed", 0),
        "by_severity": by_severity,
        "by_location": [{"location": r["_id"], "reports": r["count"]} for r in by_location],
        "by_month": [{"month": f"{r['_id']['year']}-{r['_id']['month']:02d}", "reports": r["count"]} for r in by_month],
    })


# --------------------------------------------------------------- files --
@app.get("/uploads/<path:filename>")
def serve_upload(filename):
    return send_from_directory(config.UPLOAD_DIR, filename)


@app.get("/results/<path:filename>")
def serve_result(filename):
    return send_from_directory(config.RESULTS_DIR, filename)


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=config.PORT, debug=True)
