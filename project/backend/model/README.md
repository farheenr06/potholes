# Pothole detection model

This folder should contain `best.pt` — the trained YOLOv8 weights the
backend loads (see `../config.py` → `MODEL_PATH`).

**No model file is bundled with this project.** A generic YOLOv8 model
pretrained on COCO does not know what a pothole looks like — COCO has no
"pothole" class — so a model has to be fine-tuned on pothole images
specifically. Until `best.pt` is placed here, `POST /api/detect` runs in
**demo mode**: it returns two mocked bounding boxes so the rest of the app
(reports, map, dashboard) can be built and tested end-to-end.

## Option A — use a ready-made pothole dataset (fastest)

Roboflow Universe hosts several public pothole-detection datasets already
labeled and ready for YOLOv8, e.g. search "pothole detection" at
https://universe.roboflow.com. Export a dataset in **YOLOv8** format —
Roboflow gives you a `data.yaml` plus `train/`, `valid/`, `test/` folders.

Then fine-tune from the small pretrained checkpoint:

```bash
pip install ultralytics
python scripts/train.py --data /path/to/data.yaml --epochs 60
```

This starts from `yolov8n.pt` (downloaded automatically by ultralytics on
first run) and fine-tunes it on your pothole dataset. Training on CPU
works but is slow — a free Google Colab GPU runtime is the common way to
do this for a student/prototype project.

When training finishes, copy the result into place:

```bash
cp runs/detect/train/weights/best.pt model/best.pt
```

## Option B — train on your own photos

If you'd rather use your own road photos: label them with bounding boxes
around potholes using a free tool like [Roboflow](https://roboflow.com) or
[LabelImg](https://github.com/heartexlab/labelImg), export in YOLOv8
format, and follow the same `scripts/train.py` command above.

## Verifying it worked

Once `model/best.pt` exists, restart the Flask server and check:

```bash
curl http://localhost:5000/api/health
```

`"demo_mode": false` and `"model_loaded": true` confirm the real model is
being used.
