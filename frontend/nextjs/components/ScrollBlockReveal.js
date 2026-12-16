"use client";

import { useEffect, useRef, useState } from "react";

export default function ScrollBlockReveal({ children, immediate = false, index = 0 }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(immediate);

  useEffect(() => {
    if (immediate) {
      setVisible(true);
      return;
    }

    const el = ref.current;
    if (!el) return;

    if (typeof window !== "undefined") {
      const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
      if (reduced || !("IntersectionObserver" in window)) {
        setVisible(true);
        return;
      }

      window.requestAnimationFrame(() => {
        if (!ref.current) return;
        const rect = ref.current.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.88) {
          reveal();
          observer.disconnect();
        }
      });
    }

    let revealed = false;
    const reveal = () => {
      if (revealed) return;
      revealed = true;
      setVisible(true);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            reveal();
            observer.disconnect();
            break;
          }
        }
      },
      {
        threshold: 0.08,
        rootMargin: "0px 0px -60px 0px",
      }
    );

    observer.observe(el);

    const safetyTimer = window.setTimeout(() => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 1.15) {
        reveal();
        observer.disconnect();
      }
    }, 1800);

    return () => {
      observer.disconnect();
      window.clearTimeout(safetyTimer);
    };
  }, [immediate]);

  return (
    <div
      ref={ref}
      data-block-index={index}
      data-revealed={visible ? "true" : "false"}
      className={`em-scroll-block em-wow-reveal ${visible ? "is-revealed" : ""}`}
    >
      <div className="em-wow-inner">
        {children}
      </div>
    </div>
  );
}
