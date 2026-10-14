"""
MongoDB connection helper. A single PyMongo client is created lazily and
reused across requests (Flask apps are multi-threaded by default, and
PyMongo's client is thread-safe, so one shared client is the right pattern).
"""
from pymongo import MongoClient
from pymongo.errors import ServerSelectionTimeoutError

import config

_client = None
_db = None


def get_db():
    """Return the Mongo database handle, connecting on first use."""
    global _client, _db
    if _db is None:
        _client = MongoClient(config.MONGO_URI, serverSelectionTimeoutMS=5000)
        _db = _client[config.MONGO_DB_NAME]
    return _db


def check_connection():
    """Used by the /api/health route to confirm Mongo is reachable."""
    try:
        get_db().command("ping")
        return True
    except ServerSelectionTimeoutError:
        return False


def reports_collection():
    return get_db()["reports"]
