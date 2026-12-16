"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";

const SID_STORAGE_KEY = "em_visitor_sid_v1";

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

    fetch("/api/track/pageview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sid,
        path: pathname.slice(0, 200),
        lang: langParam,
      }),
      keepalive: true,
    }).catch(() => {});
  }, [pathname, langParam]);

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return undefined;
    const sid = getOrCreateSid();
    if (!sid || sid.length < 8) return undefined;

    const sendBeat = () => {
      if (document.visibilityState === "hidden") return;
      const elapsedSec = Math.max(1, Math.round((Date.now() - startTsRef.current) / 1000));
      const payload = JSON.stringify({ sid, seconds: elapsedSec });
      if (navigator.sendBeacon) {
        const blob = new Blob([payload], { type: "application/json" });
        navigator.sendBeacon("/api/track/beat", blob);
      } else {
        fetch("/api/track/beat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
          keepalive: true,
        }).catch(() => {});
      }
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

  return null;
}
