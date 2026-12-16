"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";

const SID_STORAGE_KEY = "em_visitor_sid_v1";
const UTM_STORAGE_KEY = "em_visitor_utm_v1";

function getOrCreateSid() {
  if (typeof window === "undefined") return "";
  try {
    let sid = window.sessionStorage.getItem(SID_STORAGE_KEY) || window.localStorage.getItem(SID_STORAGE_KEY);
    if (!sid || sid.length < 8) {
      sid =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID().replace(/-/g, "")
          : `em_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
    }
    window.sessionStorage.setItem(SID_STORAGE_KEY, sid);
    window.localStorage.setItem(SID_STORAGE_KEY, sid);
    return sid.slice(0, 64);
  } catch {
    return `em_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`.slice(0, 64);
  }
}

function getAttribution(pathname, searchParams) {
  if (typeof window === "undefined") return {};
  try {
    const keys = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid"];
    const current = {};
    let hasFresh = false;
    for (const k of keys) {
      const val = searchParams?.get(k);
      if (val) {
        current[k] = val.slice(0, 150);
        hasFresh = true;
      }
    }
    const rawRef = document.referrer || "";
    const isExternalRef =
      rawRef && !rawRef.includes(window.location.hostname) && !rawRef.includes("elite-master.com.ua");
    if (isExternalRef) {
      current.referrer = rawRef.slice(0, 300);
      hasFresh = true;
    }

    const savedRaw = window.sessionStorage.getItem(UTM_STORAGE_KEY);
    const saved = savedRaw ? JSON.parse(savedRaw) : {};
    const merged = hasFresh ? { ...saved, ...current } : saved;
    if (!merged.landing_page) {
      merged.landing_page = (pathname || "/").slice(0, 200);
    }
    window.sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(merged));
    return merged;
  } catch {
    return { landing_page: (pathname || "/").slice(0, 200) };
  }
}

function sendJsonBeacon(url, payloadObj) {
  const payload = JSON.stringify(payloadObj);
  if (typeof navigator !== "undefined" && navigator.sendBeacon) {
    try {
      const blob = new Blob([payload], { type: "application/json" });
      if (navigator.sendBeacon(url, blob)) return;
    } catch {}
  }
  fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: payload,
    keepalive: true,
  }).catch(() => {});
}

export default function VisitorTracker() {
  const pathname = usePathname() || "/";
  const searchParams = useSearchParams();
  const langParam = searchParams?.get("lang") === "ru" ? "ru" : "ua";
  const lastTrackedRef = useRef("");
  const startTsRef = useRef(Date.now());

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return;
    const sid = getOrCreateSid();
    if (!sid || sid.length < 8) return;

    const dedupKey = `${sid}:${pathname}:${langParam}`;
    if (lastTrackedRef.current === dedupKey) return;
    lastTrackedRef.current = dedupKey;
    startTsRef.current = Date.now();

    const attr = getAttribution(pathname, searchParams);

    fetch("/api/track/pageview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sid,
        path: pathname.slice(0, 200),
        lang: langParam,
        referrer: attr.referrer || "",
        utm_source: attr.utm_source || "",
        utm_medium: attr.utm_medium || "",
        utm_campaign: attr.utm_campaign || "",
        utm_term: attr.utm_term || "",
        gclid: attr.gclid || "",
      }),
      keepalive: true,
    }).catch(() => {});
  }, [pathname, langParam, searchParams]);

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return undefined;
    const sid = getOrCreateSid();
    if (!sid || sid.length < 8) return undefined;

    const sendBeat = () => {
      if (document.visibilityState === "hidden") return;
      const elapsedSec = Math.max(1, Math.round((Date.now() - startTsRef.current) / 1000));
      sendJsonBeacon("/api/track/beat", { sid, seconds: elapsedSec });
    };

    const interval = window.setInterval(sendBeat, 25000);
    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        sendBeat();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [pathname]);

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return undefined;
    const sid = getOrCreateSid();
    if (!sid || sid.length < 8) return undefined;

    const onDocumentClick = (e) => {
      const target = e.target instanceof Element ? e.target : null;
      if (!target) return;

      const telLink = target.closest('a[href^="tel:"]');
      if (telLink) {
        const phone = (telLink.getAttribute("href") || "").replace(/^tel:/i, "").trim();
        sendJsonBeacon("/api/track/call", {
          sid,
          path: pathname.slice(0, 200),
          phone: phone.slice(0, 40) || "phone",
          lang: langParam,
        });
        sendJsonBeacon("/api/track/event", {
          sid,
          path: pathname.slice(0, 200),
          kind: "call_click",
          label: phone.slice(0, 80) || "phone",
          lang: langParam,
        });
        return;
      }

      const ctaEl = target.closest('[data-testid^="hero-cta"], .em-call, a[href="#zayavka"]');
      if (ctaEl) {
        const label = (ctaEl.textContent || "CTA").trim().slice(0, 80);
        sendJsonBeacon("/api/track/event", {
          sid,
          path: pathname.slice(0, 200),
          kind: "cta_click",
          label,
          lang: langParam,
        });
      }
    };

    const onDocumentSubmit = (e) => {
      const form = e.target instanceof HTMLFormElement ? e.target : null;
      if (!form) return;
      const formId = form.getAttribute("data-testid") || form.getAttribute("id") || "lead_form";
      sendJsonBeacon("/api/track/event", {
        sid,
        path: pathname.slice(0, 200),
        kind: "lead_submit",
        label: formId.slice(0, 80),
        lang: langParam,
      });
    };

    document.addEventListener("click", onDocumentClick, true);
    document.addEventListener("submit", onDocumentSubmit, true);

    return () => {
      document.removeEventListener("click", onDocumentClick, true);
      document.removeEventListener("submit", onDocumentSubmit, true);
    };
  }, [pathname, langParam]);

  return null;
}
