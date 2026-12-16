import logging
import os
import uuid
from datetime import datetime, timedelta, timezone
from pathlib import Path

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, APIRouter, BackgroundTasks, HTTPException, Request, Response
from pydantic import BaseModel, Field
from starlette.middleware.cors import CORSMiddleware
from typing import Optional

from admin_routes import admin_router, normalize_seo
from agent import agent_router, cron_router
from agent_extras import track_router
from analytics import client_ip, is_bot, track_beat, track_event, track_pageview
from authlib import (
    get_current_user,
    issue_auth_tokens,
    seed_admin,
    set_auth_cookies,
    verify_password,
)
from database import db
from emailer import lead_notification_html, send_email
from seed_data import ensure_seed
from seed_posts import ensure_posts_seed
from storage import get_object, init_storage
from telegram import lead_telegram_text, send_telegram

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

app = FastAPI()
api_router = APIRouter(prefix="/api")

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
)
logger = logging.getLogger(__name__)
# httpx logs full request URLs, which would put the Telegram bot token into the log file.
logging.getLogger("httpx").setLevel(logging.WARNING)

# CORS: explicit frontend origins (wildcard is incompatible with credentials)
_origins = [o.strip() for o in os.environ.get('CORS_ORIGINS', '').split(',') if o.strip() and o.strip() != '*']
if not _origins:
    _origins = ["http://localhost:3000"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def security_headers(request: Request, call_next):
    resp = await call_next(request)
    resp.headers.setdefault("X-Content-Type-Options", "nosniff")
    resp.headers.setdefault("X-Frame-Options", "SAMEORIGIN")
    resp.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
    return resp


# ---------- Public: pages & settings ----------

@api_router.get("/")
async def root():
    return {"message": "Elite Master API"}


@api_router.get("/pages")
async def list_pages():
    docs = await db.pages.find({"published": True, "is_preview": {"$ne": True}}, {"_id": 0}).sort("order", 1).to_list(500)
    result = []
    for p in docs:
        item = {
            k: p[k]
            for k in ("id", "slug", "title", "navLabel", "inNav", "order", "category", "blocks")
            if k in p
        }
        item["seo"] = normalize_seo(p.get("seo"))
        result.append(item)
    return result


@api_router.get("/pages/by-slug/{slug:path}")
async def get_page(slug: str):
    slug = slug.strip("/")
    page = await db.pages.find_one({"slug": slug, "published": True}, {"_id": 0})
    if not page:
        raise HTTPException(status_code=404, detail="Сторінку не знайдено")
    page["seo"] = normalize_seo(page.get("seo"))
    return page


@api_router.get("/settings")
async def get_settings():
    doc = await db.settings.find_one(
        {"_key": "site"},
        {"_id": 0, "notify_email": 0, "telegram_bot_token": 0, "telegram_chat_id": 0},
    )
    return doc or {}


# ---------- Public: sitemap ----------

@api_router.get("/sitemap.xml")
async def sitemap(request: Request):
    pages = await db.pages.find({"published": True, "is_preview": {"$ne": True}}, {"_id": 0, "slug": 1, "updated_at": 1}).to_list(500)
    posts = await db.posts.find({"published": True}, {"_id": 0, "slug": 1, "updated_at": 1}).to_list(500)
    # Завжди публічний домен сайту (не hostname Railway)
    base = (os.environ.get("PUBLIC_SITE_URL") or os.environ.get("SITE_URL") or "https://www.elite-master.com.ua").rstrip("/")
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    urls = []
    for p in pages:
        loc = base + ("/" if p["slug"] == "home" else f"/{p['slug']}")
        lastmod = str(p.get("updated_at", ""))[:10] or today
        urls.append(f"  <url><loc>{loc}</loc><lastmod>{lastmod}</lastmod></url>")
    urls.append(f"  <url><loc>{base}/blog</loc><lastmod>{today}</lastmod></url>")
    for p in posts:
        lastmod = str(p.get("updated_at", ""))[:10] or today
        urls.append(f"  <url><loc>{base}/blog/{p['slug']}</loc><lastmod>{lastmod}</lastmod></url>")
    xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    xml += "\n".join(urls) + "\n</urlset>\n"
    return Response(content=xml, media_type="application/xml")


# ---------- Public: blog ----------

@api_router.get("/blog")
async def list_blog():
    docs = await db.posts.find(
        {"published": True},
        {"_id": 0, "id": 1, "slug": 1, "title": 1, "excerpt": 1, "image": 1, "created_at": 1},
    ).sort("created_at", -1).to_list(300)
    return docs


@api_router.get("/blog/{slug}")
async def get_blog_post(slug: str):
    slug = slug.strip("/")
    post = await db.posts.find_one({"slug": slug, "published": True}, {"_id": 0})
    if not post:
        raise HTTPException(status_code=404, detail="Статтю не знайдено")
    return post


# ---------- Public: leads ----------

class LeadCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    phone: str = Field(min_length=7, max_length=30)
    appliance: Optional[str] = ""
    message: Optional[str] = ""


async def notify_new_lead(lead: dict):
    settings = await db.settings.find_one({"_key": "site"}) or {}
    to = settings.get("notify_email")
    if to:
        try:
            await send_email(to=to, subject="Нова заявка з сайту Elite Master", html=lead_notification_html(lead))
            logger.info(f"Lead email sent for lead {lead.get('id')}")
        except Exception as e:
            logger.warning(f"Lead email failed: {e}")
    tg_token = settings.get("telegram_bot_token")
    tg_chat = settings.get("telegram_chat_id")
    if tg_token and tg_chat:
        result = await send_telegram(tg_token, tg_chat, lead_telegram_text(lead))
        if result and result.get("ok"):
            logger.info(f"Lead telegram sent for lead {lead.get('id')}")


@api_router.post("/leads")
async def create_lead(payload: LeadCreate, background_tasks: BackgroundTasks):
    lead = {
        "id": str(uuid.uuid4()),
        **payload.model_dump(),
        "status": "new",
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.leads.insert_one(lead)
    background_tasks.add_task(notify_new_lead, lead)
    return {"ok": True}


# ---------- Public: reviews ----------

class ReviewCreate(BaseModel):
    name: str = Field(min_length=2, max_length=60)
    text: str = Field(min_length=10, max_length=1000)
    rating: Optional[int] = None


async def notify_new_review(review: dict):
    try:
        settings = await db.settings.find_one({"_key": "site"})
        to = (settings or {}).get("notify_email")
        if not to:
            return
        from emailer import review_notification_html

        await send_email(to=to, subject="Новий відгук на сайті Elite Master", html=review_notification_html(review))
        logger.info(f"Review email sent for review {review.get('id')}")
    except Exception as e:
        logger.warning(f"Review email failed: {e}")


@api_router.post("/reviews")
async def create_review(payload: ReviewCreate, background_tasks: BackgroundTasks):
    if payload.rating is not None and not 1 <= payload.rating <= 5:
        raise HTTPException(status_code=400, detail="Оцінка має бути від 1 до 5")
    review = {
        "id": str(uuid.uuid4()),
        **payload.model_dump(),
        "status": "new",
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.review_submissions.insert_one(review)
    background_tasks.add_task(notify_new_review, review)
    return {"ok": True}


# ---------- Admin: telegram test ----------

@api_router.post("/admin/telegram-test")
async def telegram_test(user: dict = Depends(get_current_user)):
    settings = await db.settings.find_one({"_key": "site"}) or {}
    token = settings.get("telegram_bot_token")
    chat_id = settings.get("telegram_chat_id")
    if not token or not chat_id:
        raise HTTPException(status_code=400, detail="Спочатку вкажіть токен бота та chat ID у налаштуваннях")
    result = await send_telegram(token, chat_id, "✅ Тестове повідомлення Elite Master — Telegram-сповіщення працюють.")
    if not result or not result.get("ok"):
        raise HTTPException(status_code=502, detail="Telegram не прийняв повідомлення. Перевірте токен бота та chat ID")
    return {"ok": True}


# ---------- Public: visitor analytics ----------

class TrackPageview(BaseModel):
    sid: str = Field(min_length=8, max_length=64)
    path: str = Field(min_length=1, max_length=200)
    lang: Optional[str] = ""
    referrer: Optional[str] = ""
    utm_source: Optional[str] = ""
    utm_medium: Optional[str] = ""
    utm_campaign: Optional[str] = ""
    utm_term: Optional[str] = ""
    gclid: Optional[str] = ""


class TrackBeat(BaseModel):
    sid: str = Field(min_length=8, max_length=64)
    seconds: int = Field(default=0, ge=0)


class TrackEvent(BaseModel):
    sid: str = Field(min_length=8, max_length=64)
    path: str = Field(min_length=1, max_length=200)
    kind: str = Field(min_length=2, max_length=40)
    label: Optional[str] = ""
    lang: Optional[str] = ""


@api_router.post("/track/pageview")
async def track_pageview_ep(payload: TrackPageview, request: Request, background_tasks: BackgroundTasks):
    if not payload.path.startswith("/") or payload.path.startswith("/admin"):
        return {"ok": True}
    ua = request.headers.get("user-agent", "")
    if is_bot(ua):
        return {"ok": True}
    background_tasks.add_task(
        track_pageview,
        db,
        sid=payload.sid,
        path=payload.path,
        ip=client_ip(request),
        ua=ua,
        lang=payload.lang or "",
        referrer=payload.referrer or "",
        utm_source=payload.utm_source or "",
        utm_medium=payload.utm_medium or "",
        utm_campaign=payload.utm_campaign or "",
        utm_term=payload.utm_term or "",
        gclid=payload.gclid or "",
    )
    return {"ok": True}


@api_router.post("/track/beat")
async def track_beat_ep(payload: TrackBeat, request: Request, background_tasks: BackgroundTasks):
    ua = request.headers.get("user-agent", "")
    if is_bot(ua):
        return {"ok": True}
    background_tasks.add_task(track_beat, db, sid=payload.sid, seconds=payload.seconds)
    return {"ok": True}


@api_router.post("/track/event")
async def track_event_ep(payload: TrackEvent, request: Request, background_tasks: BackgroundTasks):
    if not payload.path.startswith("/") or payload.path.startswith("/admin"):
        return {"ok": True}
    ua = request.headers.get("user-agent", "")
    if is_bot(ua):
        return {"ok": True}
    background_tasks.add_task(
        track_event,
        db,
        sid=payload.sid,
        path=payload.path,
        kind=payload.kind,
        label=payload.label or "",
        lang=payload.lang or "",
    )
    return {"ok": True}


# ---------- Public: media ----------

@api_router.get("/media/file/{media_id}")
async def media_file(media_id: str, request: Request):
    rec = await db.media.find_one({"id": media_id, "is_deleted": False})
    if not rec:
        raise HTTPException(status_code=404, detail="Файл не знайдено")
    try:
        data, content_type = get_object(rec["storage_path"])
    except Exception as e:
        logger.error(f"Media fetch failed: {e}")
        raise HTTPException(status_code=404, detail="Файл недоступний")

    mime = rec.get("content_type") or content_type
    fname = (rec.get("original_filename") or "").lower()
    if fname.endswith(".mp4"):
        mime = "video/mp4"
    elif fname.endswith(".webm"):
        mime = "video/webm"

    total = len(data)
    range_header = request.headers.get("range")
    if range_header and range_header.startswith("bytes=") and total > 0:
        try:
            spec = range_header.replace("bytes=", "", 1).split(",")[0].strip()
            start_s, end_s = spec.split("-", 1)
            start = int(start_s) if start_s else 0
            end = int(end_s) if end_s else total - 1
            start = max(0, min(start, total - 1))
            end = max(start, min(end, total - 1))
            chunk = data[start : end + 1]
            return Response(
                content=chunk,
                status_code=206,
                media_type=mime,
                headers={
                    "Content-Range": f"bytes {start}-{end}/{total}",
                    "Accept-Ranges": "bytes",
                    "Content-Length": str(len(chunk)),
                    "Cache-Control": "public, max-age=31536000",
                },
            )
        except Exception:
            pass

    return Response(
        content=data,
        media_type=mime,
        headers={
            "Accept-Ranges": "bytes",
            "Content-Length": str(total),
            "Cache-Control": "public, max-age=31536000",
        },
    )


# ---------- Auth ----------

class LoginReq(BaseModel):
    email: str
    password: str


class RefreshReq(BaseModel):
    refresh_token: Optional[str] = None


@api_router.post("/auth/login")
async def login(payload: LoginReq, request: Request, response: Response):
    email = payload.email.strip().lower()
    ip = request.headers.get("x-forwarded-for", "").split(",")[0].strip() or (request.client.host if request.client else "unknown")
    ident = f"{ip}:{email}"
    now = datetime.now(timezone.utc)
    attempt = await db.login_attempts.find_one({"identifier": ident})
    if attempt and attempt.get("locked_until"):
        locked_until = datetime.fromisoformat(attempt["locked_until"])
        if locked_until > now:
            raise HTTPException(status_code=429, detail="Забагато спроб. Спробуйте за 15 хвилин")

    user = await db.users.find_one({"email": email})
    if not user or not verify_password(payload.password, user.get("password_hash", "")):
        fails = 1
        if attempt:
            fails = attempt.get("fails", 0) + 1
        update = {"$inc": {"fails": 1}, "$set": {"updated_at": now.isoformat()}}
        if fails >= 5:
            update["$set"]["locked_until"] = (now + timedelta(minutes=15)).isoformat()
        await db.login_attempts.update_one({"identifier": ident}, update, upsert=True)
        raise HTTPException(status_code=401, detail="Невірний email або пароль")

    await db.login_attempts.delete_many({"identifier": ident})
    user_id = user.get("id") or str(user["_id"])
    tokens = issue_auth_tokens(response, user_id, user["email"])
    return {
        "id": user.get("id"),
        "email": user["email"],
        "name": user.get("name", ""),
        "role": user.get("role", ""),
        **tokens,
    }


@api_router.post("/auth/logout")
async def logout(request: Request, response: Response):
    response.delete_cookie("access_token", path="/", samesite="none", secure=True)
    response.delete_cookie("refresh_token", path="/", samesite="none", secure=True)
    return {"ok": True}


@api_router.get("/auth/me")
async def me(user: dict = Depends(get_current_user)):
    return user


@api_router.post("/auth/refresh")
async def refresh(request: Request, response: Response, payload: Optional[RefreshReq] = None):
    token = request.cookies.get("refresh_token")
    if not token and payload and payload.refresh_token:
        token = payload.refresh_token.strip()
    if not token:
        auth_header = request.headers.get("Authorization", "")
        if auth_header.startswith("Bearer "):
            token = auth_header[7:].strip()
    if not token:
        raise HTTPException(status_code=401, detail="Не авторизовано")
    import jwt as pyjwt

    try:
        decoded = pyjwt.decode(token, os.environ["JWT_SECRET"], algorithms=["HS256"])
        if decoded.get("type") != "refresh":
            raise HTTPException(status_code=401, detail="Недійсний токен")
    except Exception:
        raise HTTPException(status_code=401, detail="Недійсний токен")
    user = await db.users.find_one({"id": decoded.get("sub")})
    if not user:
        raise HTTPException(status_code=401, detail="Користувача не знайдено")
    user_id = user.get("id") or str(user["_id"])
    tokens = issue_auth_tokens(response, user_id, user["email"])
    return {
        "id": user.get("id"),
        "email": user["email"],
        "name": user.get("name", ""),
        "role": user.get("role", ""),
        **tokens,
    }


app.include_router(api_router)
app.include_router(admin_router)
app.include_router(agent_router)
app.include_router(cron_router)
app.include_router(track_router)


@app.on_event("startup")
async def startup():
    await db.users.create_index("email", unique=True)
    await db.login_attempts.create_index("identifier")
    await db.security_events.create_index("resolved")
    await db.security_events.create_index("created_at")
    await db.analytics_sessions.create_index("id", unique=True)
    await db.analytics_sessions.create_index("last_seen")
    await db.agent_cron_runs.create_index("run_id", unique=True)
    await db.call_clicks.create_index("at")
    await db.agent_messages.create_index([("session_id", 1), ("at", 1)])
    # A report cut off by a restart would otherwise stay "running" forever and block new ones.
    # A plan interrupted by a restart (e.g. after a code file was written) is closed as executed.
    await db.agent_plans.update_many({"status": "executing"}, {"$set": {"status": "executed"}})
    await db.agent_reports.update_many(
        {"status": "running"},
        {"$set": {"status": "failed", "error": "Прервано перезапуском сервера — сформируйте отчёт ещё раз"}},
    )
    await seed_admin(db)
    await ensure_seed(db)
    await ensure_posts_seed(db)
    try:
        init_storage()
        logger.info("Storage initialized")
    except Exception as e:
        logger.error(f"Storage init failed: {e}")
    import asyncio

    async def _bg_scan():
        try:
            from security import run_scan

            summary = await run_scan(db, trigger="startup")
            logger.info(f"Security scan at startup: {summary}")
        except Exception as e:
            logger.error(f"Startup security scan failed: {e}")

    asyncio.create_task(_bg_scan())


@app.on_event("shutdown")
async def shutdown_db_client():
    from database import client

    client.close()
