"""
YOLOv8 pothole detection.

Loads a trained Ultralytics YOLOv8 model (see model/README.md for how to
get or train one) and runs inference on an uploaded road image. Draws
bounding boxes with OpenCV, estimates severity from box size relative to
the image, and returns a JSON-serializable result.

If no model file is present at config.MODEL_PATH, `is_demo_mode()` reports
True and the API falls back to a mocked response, so the rest of the
application (reports, map, dashboard) can still be developed and tested
without a trained model on hand.
"""
import os
import time
import uuid

import cv2

import config

_model = None
_model_load_failed = False


def is_demo_mode() -> bool:
    """True when no real model is available and results are being mocked."""
    return _model_load_failed or not os.path.exists(config.MODEL_PATH)


def _load_model():
    """Lazily import ultralytics and load weights (import is deferred since
    it pulls in torch, which is slow to import and unnecessary in demo mode)."""
    global _model, _model_load_failed
    if _model is not None or _model_load_failed:
        return _model
    try:
        from ultralytics import YOLO
        _model = YOLO(config.MODEL_PATH)
    except Exception as exc:  # noqa: BLE001 - want to degrade gracefully either way
        print(f"[detect] Could not load model at {config.MODEL_PATH}: {exc}")
        _model_load_failed = True
    return _model


def _severity_from_box(box_w, box_h, img_w, img_h):
    """Classify severity from how much of the image the bounding box covers.
    This is a simple, explainable heuristic — swap in a smarter rule (e.g.
    factoring in estimated real-world distance/scale) as the model matures."""
    area_ratio = (box_w * box_h) / float(img_w * img_h)
    if area_ratio < 0.02:
        return "Small"
    if area_ratio < 0.08:
        return "Medium"
    return "Severe"


def run_detection(image_path: str):
    """
    Run YOLOv8 on the image at `image_path`.

    Returns a dict:
        {
          "processed_image": "<filename in results/>",
          "potholes": [{"id", "confidence", "severity", "bbox": [x1,y1,x2,y2]}],
          "count": int,
          "confidence": float,   # highest confidence among detections
          "time_seconds": float,
          "demo_mode": bool
        }
    """
    start = time.time()
    model = _load_model()
    img = cv2.imread(image_path)
    if img is None:
        raise ValueError(f"Could not read image at {image_path}")
    img_h, img_w = img.shape[:2]

    if model is None:
        # Demo mode: no trained weights available yet. See model/README.md.
        return _mock_result(image_path, img, start)

    results = model(image_path, conf=config.DETECTION_CONFIDENCE, verbose=False)[0]

    potholes = []
    for i, box in enumerate(results.boxes):
        x1, y1, x2, y2 = [int(v) for v in box.xyxy[0].tolist()]
        conf = round(float(box.conf[0]) * 100, 1)
        severity = _severity_from_box(x2 - x1, y2 - y1, img_w, img_h)
        potholes.append({
            "id": i + 1,
            "confidence": conf,
            "severity": severity,
            "bbox": [x1, y1, x2, y2],
        })

        color = {"Small": (58, 143, 109), "Medium": (36, 179, 244), "Severe": (44, 87, 232)}[severity]
        cv2.rectangle(img, (x1, y1), (x2, y2), color, 3)
        label = f"{severity} {conf}%"
        (tw, th), _ = cv2.getTextSize(label, cv2.FONT_HERSHEY_SIMPLEX, 0.6, 2)
        cv2.rectangle(img, (x1, y1 - th - 10), (x1 + tw + 10, y1), color, -1)
        cv2.putText(img, label, (x1 + 5, y1 - 6), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255, 255, 255), 2)

    processed_filename = f"{uuid.uuid4().hex}.jpg"
    cv2.imwrite(os.path.join(config.RESULTS_DIR, processed_filename), img)

    return {
        "processed_image": processed_filename,
        "potholes": potholes,
        "count": len(potholes),
        "confidence": max((p["confidence"] for p in potholes), default=0.0),
        "time_seconds": round(time.time() - start, 2),
        "demo_mode": False,
    }


def _mock_result(image_path, img, start):
    """Fallback used until a trained best.pt is placed in backend/model/."""
    img_h, img_w = img.shape[:2]
    potholes = [
        {"id": 1, "confidence": 96.0, "severity": "Severe",
         "bbox": [int(img_w * 0.1), int(img_h * 0.4), int(img_w * 0.4), int(img_h * 0.75)]},
        {"id": 2, "confidence": 88.0, "severity": "Medium",
         "bbox": [int(img_w * 0.55), int(img_h * 0.5), int(img_w * 0.75), int(img_h * 0.68)]},
    ]
    for p in potholes:
        x1, y1, x2, y2 = p["bbox"]
        color = (44, 87, 232) if p["severity"] == "Severe" else (36, 179, 244)
        cv2.rectangle(img, (x1, y1), (x2, y2), color, 3)
        label = f"{p['severity']} {p['confidence']}% (demo)"
        cv2.putText(img, label, (x1 + 5, max(y1 - 8, 15)), cv2.FONT_HERSHEY_SIMPLEX, 0.6, color, 2)

    processed_filename = f"{uuid.uuid4().hex}.jpg"
    cv2.imwrite(os.path.join(config.RESULTS_DIR, processed_filename), img)

    return {
        "processed_image": processed_filename,
        "potholes": potholes,
        "count": len(potholes),
        "confidence": max(p["confidence"] for p in potholes),
        "time_seconds": round(time.time() - start, 2),
        "demo_mode": True,
    }
