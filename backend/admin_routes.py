import os
import re
import uuid
import logging
from collections import deque
from datetime import datetime, timedelta, timezone
from typing import Dict, List, Optional

from fastapi import APIRouter, Depends, File, HTTPException, Request, UploadFile
from pydantic import BaseModel, Field

from authlib import get_current_user
from database import db
from security import approve_baseline, record_event, run_scan, scan_upload_content
from storage import APP_NAME, put_object

logger = logging.getLogger(__name__)

import httpx


async def _trigger_revalidate(
    slug: str | None = None,
    paths: list[str] | None = None,
    content_type: str = "page",
) -> None:
    """Миттєво викликає /api/revalidate на фронтенді Next.js після змін з адмінки."""
    raw_url = (
        os.environ.get("REVALIDATE_URL")
        or os.environ.get("FRONTEND_URL")
        or os.environ.get("SITE_URL")
        or "https://www.elite-master.com.ua"
    ).strip()
    if not raw_url:
        return

    base_or_endpoint = raw_url.rstrip("/")
    if not base_or_endpoint.endswith("/api/revalidate"):
        endpoint = f"{base_or_endpoint}/api/revalidate"
    else:
        endpoint = base_or_endpoint

    secret = (os.environ.get("REVALIDATE_SECRET") or "").strip()
    route_paths: list[str] = list(paths or [])
    if slug and content_type == "page":
        clean_slug = str(slug).strip().strip("/")
        if clean_slug in ("", "home", "index"):
            route_paths.extend(["/", "/ru"])
        else:
            route_paths.extend([f"/{clean_slug}", f"/ru/{clean_slug}"])

    payload: dict = {"paths": route_paths, "type": content_type}
    if slug:
        payload["slug"] = str(slug).strip().strip("/")
    if secret:
        payload["secret"] = secret

    headers = {"Content-Type": "application/json"}
    if secret:
        headers["x-revalidate-secret"] = secret

    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = await client.post(endpoint, json=payload, headers=headers)
            logger.info(f"Revalidate webhook {endpoint} ({content_type}) -> {resp.status_code}")
    except Exception as exc:
        logger.warning(f"Revalidate webhook failed ({endpoint}): {exc}")


admin_router = APIRouter(prefix="/api/admin", dependencies=[Depends(get_current_user)])

SLUG_RE = re.compile(r"^[a-z0-9]([a-z0-9-]*[a-z0-9])?(/[a-z0-9]([a-z0-9-]*[a-z0-9])?)*$")


async def verify_origin(request: Request) -> None:
    origin = request.headers.get("origin")
    if not origin:
        return
    allowed = [o.strip() for o in os.environ.get("CORS_ORIGINS", "").split(",") if o.strip()]
    if allowed and "*" not in allowed and origin not in allowed:
        raise HTTPException(status_code=403, detail="Forbidden origin")


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


def _clean(doc: dict) -> dict:
    doc.pop("_id", None)
    return doc


def normalize_seo(seo):
    """Accept legacy field-keyed seo {title: {ua,ru}, description: {ua,ru}} and return lang-keyed seo."""
    if not isinstance(seo, dict):
        return {}
    if "ua" in seo or "ru" in seo:
        return {"ua": seo.get("ua", {}), "ru": seo.get("ru", {})}
    title = seo.get("title") or {}
    desc = seo.get("description") or {}
    if isinstance(title, dict) or isinstance(desc, dict):
        return {
            "ua": {"title": title.get("ua", ""), "description": desc.get("ua", "")},
            "ru": {"title": title.get("ru", ""), "description": desc.get("ru", "")},
        }
    return seo


# ---------- Pages ----------

class PageModel(BaseModel):
    slug: str
    title: Dict[str, str] = Field(default_factory=dict)
    navLabel: Dict[str, str] = Field(default_factory=dict)
    category: str = ""
    inNav: bool = False
    order: int = 0
    published: bool = True
    seo: Dict[str, Dict[str, str]] = Field(default_factory=dict)
    blocks: List[dict] = Field(default_factory=list)


def _preview_slug_for(page_id: str) -> str:
    safe = re.sub(r"[^a-z0-9]+", "-", str(page_id or "").lower()).strip("-") or "draft"
    return f"preview-{safe}"


async def _cleanup_preview_pages(page_id: str) -> list[str]:
    previews = await db.pages.find({"preview_for_id": page_id, "is_preview": True}, {"_id": 0, "slug": 1}).to_list(50)
    if not previews:
        return []
    await db.pages.delete_many({"preview_for_id": page_id, "is_preview": True})
    deleted_slugs = []
    for pr in previews:
        s = (pr.get("slug") or "").strip("/")
        if s:
            deleted_slugs.append(s)
            await _trigger_revalidate(slug=s, paths=[f"/{s}", f"/ru/{s}"])
    return deleted_slugs


@admin_router.get("/pages")
async def admin_list_pages():
    docs = await db.pages.find({"is_preview": {"$ne": True}}, {"_id": 0}).sort([("order", 1), ("title", 1)]).to_list(500)
    for d in docs:
        d["seo"] = normalize_seo(d.get("seo"))
    return docs


@admin_router.get("/pages/{page_id}")
async def admin_get_page(page_id: str):
    doc = await db.pages.find_one({"id": page_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Сторінку не знайдено")
    doc["seo"] = normalize_seo(doc.get("seo"))
    return doc


@admin_router.post("/pages")
async def admin_create_page(page: PageModel):
    slug = page.slug.strip("/").lower()
    if not re.match(SLUG_RE, slug):
        raise HTTPException(status_code=400, detail="Некоректний URL (slug)")
    if await db.pages.find_one({"slug": slug}):
        raise HTTPException(status_code=400, detail="Сторінка з таким URL вже існує")
    doc = {**page.model_dump(), "slug": slug, "id": str(uuid.uuid4()), "created_at": _now(), "updated_at": _now()}
    await db.pages.insert_one(doc)
    await _trigger_revalidate(slug=slug)
    return _clean(doc)


@admin_router.post("/pages/{page_id}/preview")
async def admin_create_page_preview(page_id: str, page: PageModel):
    existing = await db.pages.find_one({"id": page_id})
    if not existing:
        raise HTTPException(status_code=404, detail="Сторінку не знайдено")
    preview_slug = _preview_slug_for(page_id)
    now = _now()
    existing_preview = await db.pages.find_one({"preview_for_id": page_id, "is_preview": True})
    preview_doc = {
        **page.model_dump(),
        "id": existing_preview["id"] if existing_preview else str(uuid.uuid4()),
        "slug": preview_slug,
        "published": True,
        "inNav": False,
        "category": "",
        "is_preview": True,
        "preview_for_id": page_id,
        "created_at": existing_preview.get("created_at", now) if existing_preview else now,
        "updated_at": now,
    }
    await db.pages.update_one(
        {"preview_for_id": page_id, "is_preview": True},
        {"$set": preview_doc},
        upsert=True,
    )
    await _trigger_revalidate(slug=preview_slug, paths=[f"/{preview_slug}", f"/ru/{preview_slug}"])
    return {
        "ok": True,
        "preview_slug": preview_slug,
        "preview_url": f"/{preview_slug}",
    }


@admin_router.put("/pages/{page_id}")
async def admin_update_page(page_id: str, page: PageModel):
    slug = page.slug.strip("/").lower()
    if not re.match(SLUG_RE, slug):
        raise HTTPException(status_code=400, detail="Некоректний URL (slug)")
    existing = await db.pages.find_one({"id": page_id})
    if not existing:
        raise HTTPException(status_code=404, detail="Сторінку не знайдено")
    if slug != existing["slug"] and await db.pages.find_one({"slug": slug}):
        raise HTTPException(status_code=400, detail="Сторінка з таким URL вже існує")
    doc = {**page.model_dump(), "slug": slug, "is_preview": False, "updated_at": _now()}
    await db.pages.update_one({"id": page_id}, {"$set": doc})
    old_slug = (existing.get("slug") or "").strip("/")
    await _trigger_revalidate(slug=slug, paths=[f"/{old_slug}" if old_slug else "/"])
    deleted_previews = []
    if page.published:
        deleted_previews = await _cleanup_preview_pages(page_id)
    return {"ok": True, "deleted_previews": deleted_previews}


@admin_router.delete("/pages/{page_id}")
async def admin_delete_page(page_id: str):
    deleted_doc = await db.pages.find_one({"id": page_id})
    res = await db.pages.delete_one({"id": page_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Сторінку не знайдено")
    await _cleanup_preview_pages(page_id)
    await _trigger_revalidate(slug=(deleted_doc or {}).get("slug"))
    return {"ok": True}


# ---------- Settings ----------

class CustomCodeModel(BaseModel):
    css: str = ""
    js: str = ""


class SettingsModel(BaseModel):
    brand: Dict[str, str] = Field(default_factory=dict)
    tagline: Dict[str, str] = Field(default_factory=dict)
    phones: List[str] = Field(default_factory=list)
    email: str = ""
    support_email: str = ""
    notify_email: str = ""
    telegram_bot_token: str = ""
    telegram_chat_id: str = ""
    theme_mode: str = "summer"
    admin_bg: str = "light"
    admin_sidebar_bg: str = "classic"
    admin_nav_glass: bool = False
    admin_nav_style: str = "classic"
    admin_nav_bento: bool = False
    address: Dict[str, str] = Field(default_factory=dict)
    hours: Dict[str, str] = Field(default_factory=dict)
    viber: str = ""
    telegram: str = ""
    page_categories: List[dict] = Field(default_factory=list)
    footer_category_ids: List[str] = Field(default_factory=list)
    footer_categories_title: Dict[str, str] = Field(default_factory=dict)
    custom_code: CustomCodeModel = Field(default_factory=CustomCodeModel)


@admin_router.get("/settings")
async def admin_get_settings():
    doc = await db.settings.find_one({"_key": "site"}, {"_id": 0})
    return doc or {}


@admin_router.put("/settings")
async def admin_update_settings(settings: SettingsModel):
    """Повне оновлення налаштувань із захистом від випадкового затирання custom_code / phones / brand."""
    existing = await db.settings.find_one({"_key": "site"}) or {}
    data = settings.model_dump()

    # custom_code: не затираємо непорожній CSS/JS порожнім рядком з форми
    new_cc = dict(data.get("custom_code") or {})
    old_cc = existing.get("custom_code") or {}
    if isinstance(old_cc, dict):
        if not str(new_cc.get("css") or "").strip() and str(old_cc.get("css") or "").strip():
            new_cc["css"] = old_cc.get("css") or ""
        if not str(new_cc.get("js") or "").strip() and str(old_cc.get("js") or "").strip():
            new_cc["js"] = old_cc.get("js") or ""
    data["custom_code"] = new_cc

    # phones: якщо прийшов порожній список, а в базі були номери — лишаємо старі
    if not (data.get("phones") or []) and (existing.get("phones") or []):
        data["phones"] = existing.get("phones") or []

    # brand / tagline / address / hours — не затираємо непорожні словники порожніми
    for key in ("brand", "tagline", "address", "hours"):
        new_v = data.get(key) or {}
        old_v = existing.get(key) or {}
        if isinstance(old_v, dict) and isinstance(new_v, dict):
            if not any(str(v).strip() for v in new_v.values()) and any(str(v).strip() for v in old_v.values()):
                data[key] = old_v

    # email fields
    for key in ("email", "support_email", "notify_email", "viber", "telegram"):
        if not str(data.get(key) or "").strip() and str(existing.get(key) or "").strip():
            data[key] = existing.get(key) or ""

    # page_categories / footer_category_ids: не затираємо порожнім списком, якщо в базі вже збережено
    if not (data.get("page_categories") or []) and (existing.get("page_categories") or []):
        data["page_categories"] = existing.get("page_categories") or []
    if not (data.get("footer_category_ids") or []) and (existing.get("footer_category_ids") or []):
        data["footer_category_ids"] = existing.get("footer_category_ids") or []

    await db.settings.update_one(
        {"_key": "site"},
        {"$set": {**data, "updated_at": _now()}},
        upsert=True,
    )
    await _trigger_revalidate(paths=["/", "/ru"], content_type="settings")
    return {"ok": True}


class MenusConfigModel(BaseModel):
    custom_menus: List[dict] = Field(default_factory=list)


@admin_router.put("/menus")
async def admin_update_menus(payload: MenusConfigModel):
    """Окреме збереження конструктора меню — не зачіпає інші налаштування."""
    menus = payload.custom_menus or []
    # легка санітизація розміру
    if len(menus) > 20:
        raise HTTPException(status_code=400, detail="Забагато меню (макс. 20)")
    await db.settings.update_one(
        {"_key": "site"},
        {"$set": {"custom_menus": menus, "updated_at": _now()}},
        upsert=True,
    )
    await _trigger_revalidate(paths=["/", "/ru"], content_type="settings")
    return {"ok": True, "custom_menus": menus}


# ---------- Leads ----------

@admin_router.get("/leads")
async def admin_list_leads(status: Optional[str] = None):
    q = {"status": status} if status in ("new", "done") else {}
    docs = await db.leads.find(q, {"_id": 0}).sort("created_at", -1).to_list(500)
    return docs


class LeadStatus(BaseModel):
    status: str


@admin_router.put("/leads/{lead_id}")
async def admin_update_lead(lead_id: str, payload: LeadStatus):
    if payload.status not in ("new", "done"):
        raise HTTPException(status_code=400, detail="Невірний статус")
    res = await db.leads.update_one({"id": lead_id}, {"$set": {"status": payload.status}})
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Заявку не знайдено")
    return {"ok": True}


@admin_router.delete("/leads/{lead_id}")
async def admin_delete_lead(lead_id: str):
    res = await db.leads.delete_one({"id": lead_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Заявку не знайдено")
    return {"ok": True}


# ---------- Media ----------

ALLOWED_IMAGE_EXT = ("jpg", "jpeg", "png", "webp", "gif", "svg", "avif")
ALLOWED_VIDEO_EXT = ("mp4", "webm")
ALLOWED_MEDIA_EXT = ALLOWED_IMAGE_EXT + ALLOWED_VIDEO_EXT


@admin_router.post("/upload")
async def admin_upload(file: UploadFile = File(...)):
    filename = file.filename or "image"
    ext = (filename.split(".")[-1] if "." in filename else "").lower()
    if ext not in ALLOWED_MEDIA_EXT:
        raise HTTPException(
            status_code=400,
            detail="Дозволені зображення (jpg, png, webp, gif, svg, avif) та відео (mp4, webm)",
        )
    data = await file.read()
    max_bytes = (35 if ext in ALLOWED_VIDEO_EXT else 8) * 1024 * 1024
    if len(data) > max_bytes:
        limit_mb = 35 if ext in ALLOWED_VIDEO_EXT else 8
        raise HTTPException(status_code=400, detail=f"Максимальний розмір файлу — {limit_mb} МБ")
    ok, reason = scan_upload_content(ext, data)
    if not ok:
        await record_event(db, kind="blocked_upload", path=filename, detail=reason, severity="high")
        raise HTTPException(status_code=400, detail=f"Файл відхилено системою безпеки: {reason}")
    path = f"{APP_NAME}/uploads/{uuid.uuid4()}.{ext}"
    result = put_object(path, data, file.content_type or "application/octet-stream")
    rec = {
        "id": str(uuid.uuid4()),
        "storage_path": result.get("path", path),
        "original_filename": filename,
        "content_type": file.content_type or "application/octet-stream",
        "size": result.get("size", len(data)),
        "is_deleted": False,
        "created_at": _now(),
    }
    await db.media.insert_one(rec)
    return {"id": rec["id"], "url": f"/api/media/file/{rec['id']}"}


@admin_router.get("/media")
async def admin_list_media():
    docs = await db.media.find({"is_deleted": False}, {"_id": 0}).sort("created_at", -1).to_list(300)
    return docs


@admin_router.delete("/media/{media_id}")
async def admin_delete_media(media_id: str):
    res = await db.media.update_one({"id": media_id}, {"$set": {"is_deleted": True}})
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Файл не знайдено")
    return {"ok": True}


# ---------- Blog ----------

class PostModel(BaseModel):
    slug: str
    title: Dict[str, str] = Field(default_factory=dict)
    excerpt: Dict[str, str] = Field(default_factory=dict)
    body: Dict[str, str] = Field(default_factory=dict)
    image: str = ""
    published: bool = True
    seo: Dict[str, Dict[str, str]] = Field(default_factory=dict)


@admin_router.get("/posts")
async def admin_list_posts():
    docs = await db.posts.find({}, {"_id": 0}).sort("created_at", -1).to_list(300)
    return docs


@admin_router.get("/posts/{post_id}")
async def admin_get_post(post_id: str):
    doc = await db.posts.find_one({"id": post_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Статтю не знайдено")
    return doc


@admin_router.post("/posts")
async def admin_create_post(post: PostModel):
    slug = post.slug.strip("/").lower()
    if not re.match(r"^[a-z0-9]([a-z0-9-]*[a-z0-9])?$", slug):
        raise HTTPException(status_code=400, detail="Некоректний URL (slug)")
    if await db.posts.find_one({"slug": slug}):
        raise HTTPException(status_code=400, detail="Стаття з таким URL вже існує")
    doc = {**post.model_dump(), "slug": slug, "id": str(uuid.uuid4()), "created_at": _now(), "updated_at": _now()}
    await db.posts.insert_one(doc)
    await _trigger_revalidate(
        slug=slug,
        paths=["/blog", "/ru/blog", f"/blog/{slug}", f"/ru/blog/{slug}"],
        content_type="blog",
    )
    return _clean(doc)


@admin_router.put("/posts/{post_id}")
async def admin_update_post(post_id: str, post: PostModel):
    slug = post.slug.strip("/").lower()
    if not re.match(r"^[a-z0-9]([a-z0-9-]*[a-z0-9])?$", slug):
        raise HTTPException(status_code=400, detail="Некоректний URL (slug)")
    existing = await db.posts.find_one({"id": post_id})
    if not existing:
        raise HTTPException(status_code=404, detail="Статтю не знайдено")
    if slug != existing["slug"] and await db.posts.find_one({"slug": slug}):
        raise HTTPException(status_code=400, detail="Стаття з таким URL вже існує")
    await db.posts.update_one({"id": post_id}, {"$set": {**post.model_dump(), "slug": slug, "updated_at": _now()}})
    old_post_slug = (existing.get("slug") or "").strip("/")
    await _trigger_revalidate(
        slug=slug,
        paths=["/blog", "/ru/blog", f"/blog/{slug}", f"/ru/blog/{slug}", f"/blog/{old_post_slug}", f"/ru/blog/{old_post_slug}"],
        content_type="blog",
    )
    return {"ok": True}


@admin_router.delete("/posts/{post_id}")
async def admin_delete_post(post_id: str):
    deleted_post = await db.posts.find_one({"id": post_id})
    res = await db.posts.delete_one({"id": post_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Статтю не знайдено")
    d_slug = (deleted_post or {}).get("slug", "")
    await _trigger_revalidate(
        slug=d_slug,
        paths=["/blog", "/ru/blog", f"/blog/{d_slug}", f"/ru/blog/{d_slug}"],
        content_type="blog",
    )
    return {"ok": True}


# ---------- Review submissions ----------

@admin_router.get("/review-submissions")
async def admin_list_review_submissions():
    docs = await db.review_submissions.find({}, {"_id": 0}).sort("created_at", -1).to_list(300)
    return docs


@admin_router.post("/review-submissions/{sub_id}/publish")
async def admin_publish_review(sub_id: str):
    sub = await db.review_submissions.find_one({"id": sub_id})
    if not sub:
        raise HTTPException(status_code=404, detail="Відгук не знайдено")
    page = await db.pages.find_one({"slug": "reviews"})
    if not page:
        raise HTTPException(status_code=404, detail="Сторінку /reviews не знайдено")
    item = {
        "name": sub.get("name", ""),
        "meta": datetime.now(timezone.utc).strftime("%d.%m.%Y"),
        "text": {"ua": sub.get("text", ""), "ru": sub.get("text", "")},
    }
    if sub.get("rating"):
        item["rating"] = sub["rating"]
    updated = False
    for block in page.get("blocks", []):
        if block.get("type") == "reviews":
            block.setdefault("items", []).append(item)
            updated = True
    if not updated:
        page.setdefault("blocks", []).append({"id": str(uuid.uuid4()), "type": "reviews", "title": {"ua": "Відгуки клієнтів", "ru": "Отзывы клиентов"}, "items": [item]})
    await db.pages.update_one({"slug": "reviews"}, {"$set": {"blocks": page["blocks"], "updated_at": _now()}})
    await db.review_submissions.update_one({"id": sub_id}, {"$set": {"status": "published"}})
    await _trigger_revalidate(slug="reviews")
    return {"ok": True}


@admin_router.delete("/review-submissions/{sub_id}")
async def admin_delete_review_submission(sub_id: str):
    res = await db.review_submissions.delete_one({"id": sub_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Відгук не знайдено")
    return {"ok": True}


# ---------- Security ----------

KIND_LABELS = {
    "new_file": "Новий файл",
    "changed_file": "Змінений файл",
    "deleted_file": "Видалений файл",
    "malware_pattern": "Підозрілий код",
    "blocked_upload": "Заблоковане завантаження",
}


@admin_router.get("/security/status")
async def security_status():
    meta = await db.security_meta.find_one({"_key": "scan"}, {"_id": 0}) or {}
    open_events = await db.security_events.count_documents({"resolved": False})
    high_open = await db.security_events.count_documents({"resolved": False, "severity": "high"})
    by_kind_raw = await db.security_events.aggregate(
        [{"$match": {"resolved": False}}, {"$group": {"_id": "$kind", "count": {"$sum": 1}}}]
    ).to_list(20)
    return {
        "last_scan": meta.get("last_scan"),
        "files_count": meta.get("files_count", 0),
        "open_events": open_events,
        "high_open": high_open,
        "by_kind": {row["_id"]: row["count"] for row in by_kind_raw},
    }


@admin_router.get("/security/events")
async def security_events():
    docs = await db.security_events.find({}, {"_id": 0}).sort("created_at", -1).to_list(200)
    for d in docs:
        d["kind_label"] = KIND_LABELS.get(d.get("kind"), d.get("kind"))
    return docs


@admin_router.post("/security/scan")
async def security_scan_now():
    return await run_scan(db, trigger="manual")


@admin_router.post("/security/approve")
async def security_approve():
    return await approve_baseline(db)


@admin_router.post("/security/events/{event_id}/resolve")
async def security_resolve_event(event_id: str):
    event = await db.security_events.find_one({"id": event_id})
    if not event:
        raise HTTPException(status_code=404, detail="Подію не знайдено")
    now = _now()
    if event["kind"] == "malware_pattern":
        await db.security_allow.update_one(
            {"path": event["path"], "detail": event["detail"]},
            {"$set": {"path": event["path"], "detail": event["detail"], "created_at": now}},
            upsert=True,
        )
    elif event["kind"] in ("new_file", "changed_file"):
        import security as sec

        full = os.path.join(sec.APP_ROOT, event["path"])
        if os.path.isfile(full):
            await db.security_baseline.update_one(
                {"path": event["path"]},
                {"$set": {"path": event["path"], "sha256": sec._sha256(full), "size": os.path.getsize(full), "scanned_at": now}},
                upsert=True,
            )
    elif event["kind"] == "deleted_file":
        await db.security_baseline.delete_one({"path": event["path"]})
    await db.security_events.update_one({"id": event_id}, {"$set": {"resolved": True, "resolved_at": now}})
    return {"ok": True}


# ---------- Analytics ----------

@admin_router.get("/analytics/overview")
async def analytics_overview():
    from zoneinfo import ZoneInfo

    kyiv_tz = ZoneInfo("Europe/Kyiv")
    now_utc = datetime.now(timezone.utc)
    now_kyiv = now_utc.astimezone(kyiv_tz)

    today_start_kyiv = now_kyiv.replace(hour=0, minute=0, second=0, microsecond=0)
    today_start = today_start_kyiv.astimezone(timezone.utc).isoformat()
    week_start = (today_start_kyiv - timedelta(days=6)).astimezone(timezone.utc).isoformat()
    two_weeks_start = (today_start_kyiv - timedelta(days=13)).astimezone(timezone.utc).isoformat()
    month_start = (now_utc - timedelta(days=30)).isoformat()
    online_threshold = (now_utc - timedelta(minutes=3)).isoformat()

    total = await db.analytics_sessions.count_documents({})
    today = await db.analytics_sessions.count_documents({"started_at": {"$gte": today_start}})
    week = await db.analytics_sessions.count_documents({"started_at": {"$gte": week_start}})
    online = await db.analytics_sessions.count_documents({"last_seen": {"$gte": online_threshold}})

    month_sessions = await db.analytics_sessions.find(
        {"started_at": {"$gte": month_start}},
        {
            "_id": 0,
            "started_at": 1,
            "duration_sec": 1,
            "pages": 1,
            "events": 1,
            "calls_count": 1,
            "cta_count": 1,
            "leads_count": 1,
            "has_conversion": 1,
            "source_label": 1,
            "landing_page": 1,
            "device": 1,
            "lang": 1,
        },
    ).to_list(5000)

    total_month_sessions = len(month_sessions)
    total_dur = 0
    total_pageviews = 0
    bounces = 0
    calls_month = 0
    cta_month = 0
    leads_month = 0
    converted_sessions = 0

    page_counts = {}
    page_conversions = {}
    landing_counts = {}
    source_counts = {}
    daily_map = {}

    for i in range(14):
        day_key = (today_start_kyiv - timedelta(days=13 - i)).strftime("%Y-%m-%d")
        daily_map[day_key] = {"date": day_key, "sessions": 0, "conversions": 0}

    for s in month_sessions:
        dur = int(s.get("duration_sec") or 0)
        pages = s.get("pages") or []
        events = s.get("events") or []
        p_count = len(pages)
        calls = int(s.get("calls_count") or 0)
        ctas = int(s.get("cta_count") or 0)
        leads = int(s.get("leads_count") or 0)
        has_conv = bool(s.get("has_conversion") or calls > 0 or leads > 0 or ctas > 0)

        total_dur += dur
        total_pageviews += p_count
        calls_month += calls
        cta_month += ctas
        leads_month += leads
        if has_conv:
            converted_sessions += 1

        if p_count <= 1 and dur < 15 and not has_conv:
            bounces += 1

        src_label = s.get("source_label") or "Прямий захід"
        source_counts[src_label] = source_counts.get(src_label, 0) + 1

        lp = s.get("landing_page") or (pages[0].get("path") if pages else "/")
        if lp:
            landing_counts[lp] = landing_counts.get(lp, 0) + 1

        for p in pages:
            pth = p.get("path")
            if pth:
                page_counts[pth] = page_counts.get(pth, 0) + 1

        for ev in events:
            ev_path = ev.get("path")
            if ev_path and ev.get("kind") in {"call_click", "lead_submit", "cta_click"}:
                page_conversions[ev_path] = page_conversions.get(ev_path, 0) + 1

        started_iso = s.get("started_at")
        if started_iso and started_iso >= two_weeks_start:
            try:
                dt_kyiv = datetime.fromisoformat(started_iso.replace("Z", "+00:00")).astimezone(kyiv_tz)
                d_key = dt_kyiv.strftime("%Y-%m-%d")
                if d_key in daily_map:
                    daily_map[d_key]["sessions"] += 1
                    if has_conv:
                        daily_map[d_key]["conversions"] += 1
            except Exception:
                pass

    avg_duration = round(total_dur / total_month_sessions) if total_month_sessions else 0
    bounce_rate = round((bounces / total_month_sessions) * 100) if total_month_sessions else 0
    conversion_rate = round((converted_sessions / total_month_sessions) * 100, 1) if total_month_sessions else 0

    top_pages = [
        {
            "path": path,
            "count": count,
            "conversions": page_conversions.get(path, 0),
        }
        for path, count in sorted(page_counts.items(), key=lambda x: x[1], reverse=True)[:15]
    ]

    top_landing_pages = [
        {"path": path, "count": count}
        for path, count in sorted(landing_counts.items(), key=lambda x: x[1], reverse=True)[:10]
    ]

    sources = [
        {"source": src, "count": count}
        for src, count in sorted(source_counts.items(), key=lambda x: x[1], reverse=True)[:10]
    ]

    return {
        "total": total,
        "today": today,
        "week": week,
        "online": online,
        "avg_duration": avg_duration,
        "bounce_rate": bounce_rate,
        "pageviews_month": total_pageviews,
        "calls_month": calls_month,
        "cta_month": cta_month,
        "leads_month": leads_month,
        "conversion_rate": conversion_rate,
        "daily_14d": list(daily_map.values()),
        "sources": sources,
        "top_landing_pages": top_landing_pages,
        "top_pages": top_pages,
    }


@admin_router.get("/analytics/visitors")
async def analytics_visitors():
    docs = await db.analytics_sessions.find(
        {},
        {
            "_id": 0,
            "id": 1,
            "ip": 1,
            "device": 1,
            "started_at": 1,
            "last_seen": 1,
            "duration_sec": 1,
            "pages": 1,
            "events": 1,
            "calls_count": 1,
            "cta_count": 1,
            "leads_count": 1,
            "has_conversion": 1,
            "source_label": 1,
            "utm_source": 1,
            "utm_campaign": 1,
            "gclid": 1,
            "referrer": 1,
            "landing_page": 1,
            "lang": 1,
        },
    ).sort("last_seen", -1).to_list(100)
    for d in docs:
        pages = d.get("pages") or []
        d["pages_count"] = len(pages)
        d["calls_count"] = int(d.get("calls_count") or 0)
        d["leads_count"] = int(d.get("leads_count") or 0)
        d["source_label"] = d.get("source_label") or "Прямий захід"
        d["landing_page"] = d.get("landing_page") or (pages[0].get("path") if pages else "/")
        d["is_bounce"] = d["pages_count"] <= 1 and int(d.get("duration_sec") or 0) < 15 and not d.get("has_conversion")
    return docs


@admin_router.get("/analytics/visitors/{sid}")
async def analytics_visitor_detail(sid: str):
    doc = await db.analytics_sessions.find_one({"id": sid}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Сесію не знайдено")
    return doc


# ---------- DevTools live log buffer ----------
_SERVER_LOG_BUFFER = deque(maxlen=400)


class _MemoryLogHandler(logging.Handler):
    def emit(self, record: logging.LogRecord) -> None:
        try:
            msg = self.format(record)
        except Exception:
            msg = record.getMessage()
        _SERVER_LOG_BUFFER.append(
            {
                "t": datetime.now(timezone.utc).isoformat(),
                "level": record.levelname,
                "logger": record.name,
                "msg": msg,
            }
        )


def _ensure_memory_log_handler() -> None:
    root = logging.getLogger()
    if any(isinstance(h, _MemoryLogHandler) for h in root.handlers):
        return
    h = _MemoryLogHandler()
    h.setLevel(logging.INFO)
    h.setFormatter(logging.Formatter("%(name)s | %(message)s"))
    root.addHandler(h)
    # also attach to app loggers
    for name in ("admin_routes", "server", "uvicorn", "uvicorn.error", "uvicorn.access"):
        logging.getLogger(name).addHandler(h)


_ensure_memory_log_handler()


@admin_router.get("/devtools/logs")
async def devtools_logs(source: str = "server", limit: int = 150):
    """Логи для DevTools: server (process), database (остання активність у Mongo)."""
    _ensure_memory_log_handler()
    limit = max(1, min(int(limit or 150), 400))
    src = (source or "server").lower().strip()

    if src == "server":
        items = list(_SERVER_LOG_BUFFER)[-limit:]
        items = list(reversed(items))
        return {"source": "server", "items": items, "total": len(_SERVER_LOG_BUFFER)}

    if src == "database":
        items = []
        # security
        sec = await db.security_events.find({}, {"_id": 0}).sort("created_at", -1).to_list(min(80, limit))
        for e in sec:
            items.append(
                {
                    "t": e.get("created_at"),
                    "level": "HIGH" if e.get("severity") == "high" else "INFO",
                    "logger": "db.security_events",
                    "msg": f"{e.get('kind')}: {e.get('path') or ''} {e.get('detail') or ''}".strip(),
                    "meta": {"resolved": e.get("resolved"), "id": e.get("id")},
                }
            )
        # leads
        leads = await db.leads.find({}, {"_id": 0}).sort("created_at", -1).to_list(min(60, limit))
        for L in leads:
            items.append(
                {
                    "t": L.get("created_at"),
                    "level": "INFO",
                    "logger": "db.leads",
                    "msg": f"lead [{L.get('status')}] {L.get('name') or ''} {L.get('phone') or ''}".strip(),
                    "meta": {"id": L.get("id")},
                }
            )
        # login attempts if any
        try:
            attempts = await db.login_attempts.find({}, {"_id": 0}).sort("updated_at", -1).to_list(30)
            for a in attempts:
                items.append(
                    {
                        "t": a.get("updated_at") or a.get("created_at"),
                        "level": "WARN" if (a.get("count") or 0) > 3 else "INFO",
                        "logger": "db.login_attempts",
                        "msg": f"login attempts {a.get('identifier')}: {a.get('count')}",
                        "meta": a,
                    }
                )
        except Exception:
            pass
        # settings touch
        settings = await db.settings.find_one({"_key": "site"}, {"_id": 0, "updated_at": 1, "admin_bg": 1})
        if settings:
            items.append(
                {
                    "t": settings.get("updated_at"),
                    "level": "INFO",
                    "logger": "db.settings",
                    "msg": f"site settings updated_at={settings.get('updated_at')} admin_bg={settings.get('admin_bg')}",
                    "meta": {},
                }
            )

        def _key(x):
            return x.get("t") or ""

        items.sort(key=_key, reverse=True)
        items = items[:limit]
        return {"source": "database", "items": items, "total": len(items)}

    # page logs are client-side only
    return {"source": "page", "items": [], "total": 0, "note": "page logs are client-side"}


VALID_TILE_KEYS = {"leads", "analytics", "pages", "menus", "blog", "media", "security", "settings", "agent", "devtools", "lunos", "simulation"}


class TileOrderModel(BaseModel):
    order: List[str] = Field(default_factory=list)


@admin_router.patch("/settings/tile-order")
async def settings_tile_order(payload: TileOrderModel):
    order = [k for k in payload.order if k in VALID_TILE_KEYS]
    await db.settings.update_one({"_key": "site"}, {"$set": {"admin_tile_order": order}}, upsert=True)
    return {"ok": True, "admin_tile_order": order}
