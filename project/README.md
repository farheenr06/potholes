# AI-Based Pothole Detection and Reporting System

Full-stack app: upload a road photo, detect potholes with YOLOv8, report
them with location, track status on a live map, and manage everything
from an admin dashboard.

```
project/
├── frontend/     React + Vite + Tailwind + Leaflet
└── backend/      Flask + YOLOv8 + OpenCV + MongoDB
```

## Quick start (local development)

You'll need: **Node.js 18+**, **Python 3.10+**, and **MongoDB** (either
installed locally, or a free [MongoDB Atlas](https://www.mongodb.com/atlas)
cluster).

### 1. Backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env            # edit MONGO_URI if needed
python app.py
```

Runs at `http://localhost:5000`. Check it's healthy:

```bash
curl http://localhost:5000/api/health
```

No trained model yet? That's fine — `/api/detect` runs in **demo mode**
(mocked bounding boxes) until you add one. See `backend/model/README.md`
for how to get or train `best.pt`.

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env            # defaults to http://localhost:5000
npm run dev
```

Runs at `http://localhost:5173`. Open it in your browser — the site now
talks to the real Flask API for detection, reports, the map, and the
dashboard (falling back to sample data automatically if the backend or
database isn't reachable yet).

## Deployment

- **Frontend → Vercel**: import the `frontend/` folder as the project
  root, set the environment variable `VITE_API_URL` to your deployed
  backend URL, and deploy. Build command `npm run build`, output dir `dist`.
- **Backend → Render**: create a Web Service from the `backend/` folder,
  build command `pip install -r requirements.txt`, start command
  `gunicorn app:app` (add `gunicorn` to requirements.txt for production),
  and set `MONGO_URI`, `CORS_ORIGINS` (your Vercel URL) as environment
  variables.
- **Database**: MongoDB Atlas free tier works well for both.

## What's mocked vs. real right now

| Piece | Status |
|---|---|
| Frontend UI, routing, animations | Real, fully built |
| Flask API (detect, reports CRUD, stats) | Real, fully built |
| MongoDB storage | Real — needs a running Mongo instance |
| OpenCV bounding-box drawing, severity scoring | Real |
| YOLOv8 pothole model | **Not included** — runs in demo mode until you add `backend/model/best.pt` (see `backend/model/README.md`) |

## Database schema (`reports` collection)

```
id, name, email, phone, image_path, location, latitude, longitude,
description, severity, status, confidence, created_at
```
