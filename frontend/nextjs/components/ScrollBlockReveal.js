"use client";
import { useEffect, useRef, useState } from "react";

export default function ScrollBlockReveal({ children, immediate = false, index = 0 }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(immediate);

  useEffect(() => {
    if (immediate) { setVisible(true); return; }
    const el = ref.current;
    if (!el) return;

    if (typeof window !== "undefined") {
      const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
      if (reduced || !("IntersectionObserver" in window)) { setVisible(true); return; }
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.88) { setVisible(true); return; }
    }

    let revealed = false;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !revealed) {
            revealed = true;
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -60px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [immediate]);

  return (
    <div ref={ref} data-revealed={visible ? "true" : "false"} className={`em-scroll-block em-wow-reveal ${visible ? "is-revealed" : ""}`}>
      <div className="em-wow-inner">
        {children}
        <div className="em-wow-glimmer" aria-hidden="true" />
      </div>
    </div>
  );
}