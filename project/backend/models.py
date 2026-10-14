"""
Report document schema, validation, and JSON serialization.

MongoDB is schemaless, so this module is the single source of truth for
what a "report" document looks like (matches the Database Design section
of the project spec):

    id, name, email, image_path, location, latitude, longitude,
    description, severity, status, confidence, created_at
"""
from datetime import datetime, timezone

VALID_STATUSES = {"Pending", "Under Review", "Fixed"}
VALID_SEVERITIES = {"Small", "Medium", "Severe"}


class ValidationError(Exception):
    pass


def build_report(payload: dict, image_path: str) -> dict:
    """Validate incoming report form data and shape it into a Mongo document."""
    required = ["name", "email", "location"]
    missing = [f for f in required if not payload.get(f)]
    if missing:
        raise ValidationError(f"Missing required field(s): {', '.join(missing)}")

    severity = payload.get("severity", "Medium")
    if severity not in VALID_SEVERITIES:
        severity = "Medium"

    def _to_float(value):
        try:
            return float(value)
        except (TypeError, ValueError):
            return None

    return {
        "name": payload["name"].strip(),
        "email": payload["email"].strip(),
        "phone": payload.get("phone", "").strip(),
        "image_path": image_path,
        "location": payload["location"].strip(),
        "latitude": _to_float(payload.get("latitude")),
        "longitude": _to_float(payload.get("longitude")),
        "description": payload.get("description", "").strip(),
        "severity": severity,
        "status": "Pending",
        "confidence": _to_float(payload.get("confidence")) or 0.0,
        "created_at": datetime.now(timezone.utc),
    }


def serialize_report(doc: dict) -> dict:
    """Convert a Mongo document (with ObjectId/datetime) into JSON-safe output."""
    return {
        "id": str(doc["_id"]),
        "name": doc.get("name"),
        "email": doc.get("email"),
        "phone": doc.get("phone", ""),
        "image_path": doc.get("image_path"),
        "location": doc.get("location"),
        "latitude": doc.get("latitude"),
        "longitude": doc.get("longitude"),
        "description": doc.get("description", ""),
        "severity": doc.get("severity"),
        "status": doc.get("status"),
        "confidence": doc.get("confidence"),
        "created_at": doc["created_at"].isoformat() if doc.get("created_at") else None,
    }


def validate_status(status: str) -> str:
    if status not in VALID_STATUSES:
        raise ValidationError(f"status must be one of {sorted(VALID_STATUSES)}")
    return status
