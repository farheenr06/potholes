"""
Fine-tune YOLOv8 on a pothole dataset.

Usage:
    python scripts/train.py --data /path/to/data.yaml --epochs 60

`data.yaml` is the file Roboflow (or any YOLOv8-format export) gives you,
pointing at your train/valid/test image folders and listing the class
names. See ../model/README.md for where to get one.

After training, copy the best checkpoint into place:
    cp runs/detect/train/weights/best.pt ../model/best.pt
"""
import argparse

from ultralytics import YOLO


def main():
    parser = argparse.ArgumentParser(description="Fine-tune YOLOv8 for pothole detection")
    parser.add_argument("--data", required=True, help="Path to data.yaml")
    parser.add_argument("--epochs", type=int, default=60)
    parser.add_argument("--imgsz", type=int, default=640)
    parser.add_argument("--base-model", default="yolov8n.pt",
                         help="Pretrained checkpoint to start from (n/s/m/l/x sizes available)")
    args = parser.parse_args()

    model = YOLO(args.base_model)
    model.train(data=args.data, epochs=args.epochs, imgsz=args.imgsz)


if __name__ == "__main__":
    main()
