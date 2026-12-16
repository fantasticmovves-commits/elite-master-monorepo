import base64
import hashlib
import logging
import os
from pathlib import Path

from pymongo import MongoClient
import requests

logger = logging.getLogger(__name__)

STORAGE_BASE = (os.environ.get("INTEGRATION_PROXY_URL") or "").strip() or "https://integrations.emergentagent.com"
STORAGE_URL = STORAGE_BASE.rstrip("/") + "/objstore/api/v1/storage"
EMERGENT_KEY = (os.environ.get("EMERGENT_LLM_KEY") or "").strip()
APP_NAME = "elite-master"

MONGO_URL = (os.environ.get("MONGO_URL") or "").strip()
DB_NAME = (os.environ.get("DB_NAME") or "elite_master").strip()

LOCAL_STORAGE_DIR = Path(
    (os.environ.get("LOCAL_STORAGE_DIR") or "").strip()
    or (Path(__file__).resolve().parent / "storage_data")
)

CHUNK_SIZE = 4 * 1024 * 1024  # 4 MB per chunk to stay well under MongoDB 16 MB BSON limit

_storage_key = None
_mongo_client = None


def _get_blobs_collection():
    global _mongo_client
    if not MONGO_URL:
        return None, None
    if _mongo_client is None:
        _mongo_client = MongoClient(MONGO_URL, serverSelectionTimeoutMS=5000)
    db = _mongo_client[DB_NAME]
    return db["media_blobs"], db["media_chunks"]


def _save_to_mongo(path: str, data: bytes, content_type: str) -> bool:
    blobs_col, chunks_col = _get_blobs_collection()
    if blobs_col is None or chunks_col is None:
        return False
    try:
        doc_id = hashlib.sha256(path.encode("utf-8")).hexdigest()
        total_chunks = (len(data) + CHUNK_SIZE - 1) // CHUNK_SIZE if data else 1

        chunks_col.delete_many({"blob_id": doc_id})
        for idx in range(max(1, total_chunks)):
            part = data[idx * CHUNK_SIZE : (idx + 1) * CHUNK_SIZE]
            chunks_col.insert_one(
                {
                    "blob_id": doc_id,
                    "idx": idx,
                    "data_b64": base64.b64encode(part).decode("ascii"),
                }
            )

        blobs_col.update_one(
            {"path": path},
            {
                "$set": {
                    "blob_id": doc_id,
                    "path": path,
                    "content_type": content_type or "application/octet-stream",
                    "size": len(data),
                    "chunks_count": max(1, total_chunks),
                }
            },
            upsert=True,
        )
        return True
    except Exception as exc:
        logger.warning(f"MongoDB persistent media save failed ({exc})")
        return False


def _load_from_mongo(path: str) -> tuple[bytes, str] | None:
    blobs_col, chunks_col = _get_blobs_collection()
    if blobs_col is None or chunks_col is None:
        return None
    try:
        meta = blobs_col.find_one({"path": path}, {"_id": 0})
        if not meta:
            return None
        blob_id = meta.get("blob_id")
        if not blob_id:
            return None
        chunk_docs = list(chunks_col.find({"blob_id": blob_id}, {"_id": 0}).sort("idx", 1))
        if not chunk_docs:
            return None
        raw = b"".join(base64.b64decode(d["data_b64"]) for d in chunk_docs if d.get("data_b64"))
        return raw, meta.get("content_type") or "application/octet-stream"
    except Exception as exc:
        logger.warning(f"MongoDB persistent media read failed ({exc})")
        return None


def _local_file_path(path: str) -> Path:
    clean = path.lstrip("/").replace("..", "")
    return LOCAL_STORAGE_DIR / clean


def init_storage(force: bool = False):
    global _storage_key
    try:
        LOCAL_STORAGE_DIR.mkdir(parents=True, exist_ok=True)
    except Exception:
        pass
    if not EMERGENT_KEY:
        return None
    if _storage_key and not force:
        return _storage_key
    try:
        resp = requests.post(
            f"{STORAGE_URL}/init",
            json={"emergent_key": EMERGENT_KEY},
            timeout=15,
        )
        resp.raise_for_status()
        _storage_key = resp.json().get("storage_key")
        return _storage_key
    except Exception as exc:
        logger.warning(f"Remote objstore init skipped ({exc})")
        return None


def put_object(path: str, data: bytes, content_type: str) -> dict:
    saved_mongo = _save_to_mongo(path, data, content_type)

    key = init_storage()
    if key:
        try:
            resp = requests.put(
                f"{STORAGE_URL}/objects/{path}",
                headers={"X-Storage-Key": key, "Content-Type": content_type},
                data=data,
                timeout=120,
            )
            resp.raise_for_status()
            res_json = resp.json() if resp.content else {}
            return {"path": res_json.get("path", path), "size": len(data), "storage": "mongo+objstore"}
        except Exception as exc:
            logger.warning(f"Remote objstore put failed ({exc}); using persistent MongoDB")

    if saved_mongo:
        return {"path": path, "size": len(data), "storage": "mongodb"}

    try:
        target = _local_file_path(path)
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(data)
    except Exception:
        pass
    return {"path": path, "size": len(data), "storage": "local"}


def get_object(path: str) -> tuple[bytes, str]:
    mongo_hit = _load_from_mongo(path)
    if mongo_hit is not None:
        return mongo_hit

    target = _local_file_path(path)
    if target.is_file():
        return target.read_bytes(), "application/octet-stream"

    key = init_storage()
    if key:
        resp = requests.get(
            f"{STORAGE_URL}/objects/{path}",
            headers={"X-Storage-Key": key},
            timeout=60,
        )
        resp.raise_for_status()
        data = resp.content
        ct = resp.headers.get("Content-Type", "application/octet-stream")
        # Backfill into MongoDB so future deploys always have it even if remote store resets
        _save_to_mongo(path, data, ct)
        return data, ct

    raise FileNotFoundError(f"Object not found in persistent storage: {path}")
