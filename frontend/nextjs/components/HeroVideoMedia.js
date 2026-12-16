"use client";

import { useEffect, useState } from "react";

/**
 * SEO- та PageSpeed-оптимізований компонент відео для Hero-блоку.
 * Миттєво показує статичну обкладинку (poster) для швидкого LCP,
 * а відеопотік підключає вже після першого відмалювання сторінки.
 */
export default function HeroVideoMedia({
  videoUrl,
  posterUrl,
  alt = "Elite Master",
  imageAlt = "",
  videoAlt = "",
  className = "h-full w-full object-cover",
}) {
  const [canLoadVideo, setCanLoadVideo] = useState(false);

  const resolvedImgAlt = (imageAlt || alt || "Elite Master").trim();
  const resolvedVidAlt = (videoAlt || imageAlt || alt || "Elite Master").trim();

  useEffect(() => {
    if (!videoUrl) return undefined;

    if (typeof window !== "undefined") {
      const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
      const conn = navigator?.connection;
      const saveData = Boolean(conn?.saveData);
      const slowNet = conn?.effectiveType === "slow-2g" || conn?.effectiveType === "2g";
      if (reduced || saveData || slowNet) {
        return undefined;
      }
    }

    const timer = window.setTimeout(() => {
      setCanLoadVideo(true);
    }, 650);

    return () => window.clearTimeout(timer);
  }, [videoUrl]);

  if (!videoUrl) {
    return posterUrl ? (
      <img
        src={posterUrl}
        alt={resolvedImgAlt}
        className={className}
        loading="eager"
        fetchPriority="high"
      />
    ) : null;
  }

  return (
    <div className="relative h-full w-full overflow-hidden">
      {posterUrl ? (
        <img
          src={posterUrl}
          alt={resolvedImgAlt}
          className={className}
          loading="eager"
          fetchPriority="high"
        />
      ) : null}
      {canLoadVideo ? (
        <video
          src={videoUrl}
          poster={posterUrl || undefined}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-label={resolvedVidAlt}
          title={resolvedVidAlt}
          className={`${posterUrl ? "absolute inset-0 " : ""}${className}`}
        />
      ) : null}
    </div>
  );
}
