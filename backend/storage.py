import logging
import os
from pathlib import Path

import requests

logger = logging.getLogger(__name__)

STORAGE_BASE = (os.environ.get("INTEGRATION_PROXY_URL") or "").strip() or "https://integrations.emergentagent.com"
STORAGE_URL = STORAGE_BASE.rstrip("/") + "/objstore/api/v1/storage"
EMERGENT_KEY = (os.environ.get("EMERGENT_LLM_KEY") or "").strip()
APP_NAME = "elite-master"

LOCAL_STORAGE_DIR = Path(
    (os.environ.get("LOCAL_STORAGE_DIR") or "").strip()
    or (Path(__file__).resolve().parent / "storage_data")
)

storage_key = None


def _local_file_path(path: str) -> Path:
    clean = path.lstrip("/").replace("..", "")
    return LOCAL_STORAGE_DIR / clean


def init_storage(force: bool = False):
    global storage_key
    LOCAL_STORAGE_DIR.mkdir(parents=True, exist_ok=True)
    if not EMERGENT_KEY:
        logger.warning("EMERGENT_LLM_KEY is not set; using local storage fallback")
        return None
    if storage_key and not force:
        return storage_key
    try:
        resp = requests.post(
            f"{STORAGE_URL}/init",
            json={"emergent_key": EMERGENT_KEY},
            timeout=20,
        )
        resp.raise_for_status()
        storage_key = resp.json().get("storage_key")
        return storage_key
    except Exception as exc:
        logger.warning(f"Remote objstore init failed ({exc}); falling back to local storage")
        return None


def put_object(path: str, data: bytes, content_type: str) -> dict:
    LOCAL_STORAGE_DIR.mkdir(parents=True, exist_ok=True)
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
            return resp.json()
        except Exception as exc:
            logger.warning(f"Remote objstore put failed ({exc}); saving locally")

    target = _local_file_path(path)
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(data)
    return {"path": path, "size": len(data), "storage": "local"}


def get_object(path: str) -> tuple[bytes, str]:
    target = _local_file_path(path)
    if target.is_file():
        return target.read_bytes(), "application/octet-stream"

    key = init_storage()
    if not key:
        raise FileNotFoundError(f"Object not found in local or remote storage: {path}")

    resp = requests.get(
        f"{STORAGE_URL}/objects/{path}",
        headers={"X-Storage-Key": key},
        timeout=60,
    )
    resp.raise_for_status()
    return resp.content, resp.headers.get("Content-Type", "application/octet-stream")
