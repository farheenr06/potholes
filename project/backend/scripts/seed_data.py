"""
Seed the MongoDB `reports` collection with sample data.

Edit the SAMPLE_REPORTS list below with your own pothole photos and
locations, then run:

    python scripts/seed_data.py

To wipe existing reports first:

    python scripts/seed_data.py --clear

Where images come from:
  - "image_url": a direct link to a photo already on the web (easiest —
    no upload needed, the frontend will just load it from that URL). Use
    your own photos hosted anywhere (e.g. imgur, a Google Drive share
    link converted to direct-view, GitHub raw, etc.)
  - OR: drop a .jpg file into backend/uploads/ yourself and reference it
    as "image_path": "/uploads/your_filename.jpg" instead of image_url.

Coordinates: get lat/lng for a real address quickly by right-clicking the
location on Google Maps -> the numbers that pop up (e.g. 19.2183, 72.9781)
are (latitude, longitude) in that order.
"""
import argparse
import os
import sys
from datetime import datetime, timedelta, timezone

# Make sure the backend/ folder (one level up from scripts/) is importable,
# regardless of whether this is run as `python scripts/seed_data.py` or
# from inside the scripts folder directly.
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from database import reports_collection

# ---------------------------------------------------------------------
# EDIT THIS LIST — replace with your own real pothole reports.
# `image_url` can be any direct image link. Leave `image_path` as None
# unless you've placed a file in backend/uploads/ yourself.
# ---------------------------------------------------------------------
SAMPLE_REPORTS = [
    {
        "name": "Farheen",
        "email": "farheen.r@somaiya.edu",
        "phone": "9324482489",
        "image_url": "https://images.unsplash.com/photo-1594818379496-da1e345b0ded?w=800",
        "location": "MG Road, Thane",
        "latitude": 19.2183,
        "longitude": 72.9781,
        "description": "Large pothole near the bus stop, has been growing after the rain.",
        "severity": "Severe",
        "status": "Pending",
        "confidence": 96.0,
        "days_ago": 2,
    },
    {
        "name": "Farheen",
        "email": "farheen.r@somaiya.edu",
        "phone": "9324482489",
        "image_url": "https://images.unsplash.com/photo-1516910556293-fa3c8b912b95?w=800",
        "location": "Ghodbunder Road, Thane",
        "latitude": 19.2403,
        "longitude": 72.9781,
        "description": "Cluster of medium potholes across the left lane.",
        "severity": "Medium",
        "status": "Under Review",
        "confidence": 91.0,
        "days_ago": 6,
    },
    {
        "name": "Farheen",
        "email": "farheen.r@somaiya.edu",
        "phone": "9324482489",
        "image_url": "https://images.unsplash.com/photo-1601058268499-e52658b8bb88?w=800",
        "location": "Eastern Express Highway",
        "latitude": 19.1943,
        "longitude": 72.9634,
        "description": "Small pothole, already patched once but reopening.",
        "severity": "Small",
        "status": "Fixed",
        "confidence": 88.0,
        "days_ago": 14,
    },
    {
        "name": "Farheen",
        "email": "farheen.r@somaiya.edu",
        "phone": "9324482489",
        "image_url": "https://images.unsplash.com/photo-1571847140471-1d7766e825ea?w=800",
        "location": "Vartak Nagar, Thane",
        "latitude": 19.2010,
        "longitude": 72.9635,
        "description": "Repaired last week, marking as fixed.",
        "severity": "Medium",
        "status": "Fixed",
        "confidence": 93.0,
        "days_ago": 20,
    },
    {
        "name": "Farheen",
        "email": "farheen.r@somaiya.edu",
        "phone": "9324482489",
        "image_url": "https://images.unsplash.com/photo-1517420704952-d9f39e95b43e?w=800",
        "location": "Kolshet Road, Thane",
        "latitude": 19.2280,
        "longitude": 72.9720,
        "description": "Deep pothole causing traffic to swerve, needs urgent attention.",
        "severity": "Severe",
        "status": "Pending",
        "confidence": 97.0,
        "days_ago": 1,
    },
]


def build_document(entry: dict) -> dict:
    created_at = datetime.now(timezone.utc) - timedelta(days=entry.get("days_ago", 0))
    return {
        "name": entry["name"],
        "email": entry["email"],
        "phone": entry.get("phone", ""),
        "image_path": entry.get("image_path") or entry.get("image_url"),
        "location": entry["location"],
        "latitude": entry["latitude"],
        "longitude": entry["longitude"],
        "description": entry.get("description", ""),
        "severity": entry.get("severity", "Medium"),
        "status": entry.get("status", "Pending"),
        "confidence": entry.get("confidence", 0.0),
        "created_at": created_at,
    }


def main():
    parser = argparse.ArgumentParser(description="Seed the reports collection with sample data")
    parser.add_argument("--clear", action="store_true", help="Delete all existing reports first")
    args = parser.parse_args()

    col = reports_collection()

    if args.clear:
        result = col.delete_many({})
        print(f"Cleared {result.deleted_count} existing report(s).")

    docs = [build_document(entry) for entry in SAMPLE_REPORTS]
    result = col.insert_many(docs)
    print(f"Inserted {len(result.inserted_ids)} sample report(s) into MongoDB.")


if __name__ == "__main__":
    main()
