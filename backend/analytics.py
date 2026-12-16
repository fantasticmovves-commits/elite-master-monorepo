import logging
import re
from datetime import datetime, timezone
from urllib.parse import urlparse
from zoneinfo import ZoneInfo

logger = logging.getLogger(__name__)

KYIV_TZ = ZoneInfo("Europe/Kyiv")
BOT_RE = re.compile(r"bot|spider|crawler|slurp|bingpreview|facebookexternal|whatsapp|telegrambot|pingdom|uptime", re.I)
MAX_PAGES_PER_SESSION = 100
MAX_EVENTS_PER_SESSION = 50


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


def kyiv_now() -> datetime:
    return datetime.now(KYIV_TZ)


def client_ip(request) -> str:
    fwd = request.headers.get("x-forwarded-for")
    if fwd:
        return fwd.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


def is_bot(ua: str) -> bool:
    return bool(BOT_RE.search(ua or ""))


def classify_source(
    *,
    utm_source: str = "",
    utm_medium: str = "",
    utm_campaign: str = "",
    gclid: str = "",
    referrer: str = "",
) -> str:
    src = (utm_source or "").strip().lower()
    med = (utm_medium or "").strip().lower()
    if gclid or (src == "google" and med in {"cpc", "ppc", "paid", "ads"}):
        return f"Google Ads ({utm_campaign})" if utm_campaign else "Google Ads"
    if src:
        return f"{utm_source} / {utm_medium}" if utm_medium else utm_source
    if referrer:
        try:
            host = (urlparse(referrer).hostname or "").lower().removeprefix("www.")
        except Exception:
            host = ""
        if "google." in host:
            return "Google (органіка)"
        if "bing." in host:
            return "Bing (органіка)"
        if "facebook." in host or "instagram." in host or "t.me" in host:
            return f"Соцмережі ({host})"
        if host:
            return f"Перехід ({host})"
    return "Прямий захід"


def parse_device(ua: str) -> dict:
    ua = ua or ""
    low = ua.lower()
    if "ipad" in low or "tablet" in low:
        dtype = "tablet"
    elif "mobile" in low or "iphone" in low or "android" in low:
        dtype = "mobile"
    else:
        dtype = "desktop"

    if "windows" in low:
        os_name = "Windows"
    elif "android" in low:
        os_name = "Android"
    elif "iphone" in low or "ipad" in low:
        os_name = "iOS"
    elif "mac os" in low or "macintosh" in low:
        os_name = "macOS"
    elif "linux" in low:
        os_name = "Linux"
    else:
        os_name = "інша ОС"

    if "edg/" in low or "edge" in low:
        browser = "Edge"
    elif "opr/" in low or "opera" in low:
        browser = "Opera"
    elif "chrome" in low and "chromium" not in low:
        browser = "Chrome"
    elif "safari" in low and "chrome" not in low:
        browser = "Safari"
    elif "firefox" in low:
        browser = "Firefox"
    else:
        browser = "інший"

    return {"type": dtype, "os": os_name, "browser": browser}


async def track_pageview(
    db,
    *,
    sid: str,
    path: str,
    ip: str,
    ua: str,
    lang: str = "",
    referrer: str = "",
    utm_source: str = "",
    utm_medium: str = "",
    utm_campaign: str = "",
    utm_term: str = "",
    gclid: str = "",
) -> None:
    now = _now()
    clean_path = path[:200]
    source_label = classify_source(
        utm_source=utm_source,
        utm_medium=utm_medium,
        utm_campaign=utm_campaign,
        gclid=gclid,
        referrer=referrer,
    )
    set_fields = {"last_seen": now}
    if gclid or utm_source:
        set_fields["source_label"] = source_label
        if gclid:
            set_fields["gclid"] = gclid[:150]
        if utm_source:
            set_fields["utm_source"] = utm_source[:150]
        if utm_medium:
            set_fields["utm_medium"] = utm_medium[:150]
        if utm_campaign:
            set_fields["utm_campaign"] = utm_campaign[:150]
        if utm_term:
            set_fields["utm_term"] = utm_term[:150]

    update = {
        "$setOnInsert": {
            "id": sid,
            "ip": ip,
            "ua": ua[:300],
            "device": parse_device(ua),
            "started_at": now,
            "duration_sec": 0,
            "lang": lang,
            "landing_page": clean_path,
            "referrer": referrer[:300],
            "utm_source": utm_source[:150],
            "utm_medium": utm_medium[:150],
            "utm_campaign": utm_campaign[:150],
            "utm_term": utm_term[:150],
            "gclid": gclid[:150],
            "source_label": source_label,
        },
        "$set": set_fields,
        "$push": {"pages": {"$each": [{"path": clean_path, "at": now}], "$slice": -MAX_PAGES_PER_SESSION}},
    }
    await db.analytics_sessions.update_one({"id": sid}, update, upsert=True)


async def track_beat(db, *, sid: str, seconds: int) -> None:
    await db.analytics_sessions.update_one(
        {"id": sid},
        {"$set": {"last_seen": _now()}, "$max": {"duration_sec": max(0, min(seconds, 24 * 3600))}},
    )


async def track_event(db, *, sid: str, path: str, kind: str, label: str = "", lang: str = "") -> None:
    now = _now()
    clean_kind = (kind or "event")[:40]
    clean_path = (path or "/")[:200]
    clean_label = (label or "")[:120]
    inc_fields = {"events_count": 1}
    if clean_kind == "call_click":
        inc_fields["calls_count"] = 1
    elif clean_kind == "cta_click":
        inc_fields["cta_count"] = 1
    elif clean_kind == "lead_submit":
        inc_fields["leads_count"] = 1

    await db.analytics_sessions.update_one(
        {"id": sid},
        {
            "$set": {"last_seen": now, "has_conversion": True},
            "$inc": inc_fields,
            "$push": {
                "events": {
                    "$each": [{"kind": clean_kind, "path": clean_path, "label": clean_label, "at": now}],
                    "$slice": -MAX_EVENTS_PER_SESSION,
                }
            },
        },
        upsert=False,
    )
