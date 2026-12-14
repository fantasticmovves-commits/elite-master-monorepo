"use client";

import { useEffect } from "react";

export default function Error({ error, reset }) {
  useEffect(() => {
    if (error) {
      console.error("App route error:", error);
    }
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-6 py-16 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#0A44CA]">
        Elite Master
      </p>
      <h2 className="mt-3 font-serif text-3xl font-medium text-[#191B20]">
        Тимчасова помилка завантаження сторінки
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-[#5C5D60]">
        Спробуйте оновити сторінку або повернутися на головну.
      </p>
      {error?.digest ? (
        <p className="mt-2 font-mono text-xs text-[#5C5D60]/70">Digest: {error.digest}</p>
      ) : null}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => reset?.()}
          className="rounded-full bg-[#0A44CA] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0836A3]"
        >
          Спробувати ще раз
        </button>
        <a
          href="/"
          className="rounded-full border border-black/15 px-6 py-2.5 text-sm font-semibold text-[#191B20] transition hover:border-[#0A44CA] hover:text-[#0A44CA]"
        >
          На головну
        </a>
      </div>
    </div>
  );
}
