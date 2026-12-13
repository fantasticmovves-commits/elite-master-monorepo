import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F9F8F6] px-6 text-center text-[#191B20]">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#0A44CA]">404</p>
      <h1 className="mt-4 font-serif text-4xl font-medium sm:text-5xl">Сторінку не знайдено</h1>
      <p className="mt-3 max-w-md text-[15px] text-[#5C5D60]">
        Можливо, сторінку було переміщено або ви перейшли за застарілим посиланням.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex items-center rounded-full bg-[#0A44CA] px-7 py-3.5 text-[14px] font-semibold text-white hover:bg-[#0836A3]"
      >
        На головну
      </Link>
    </div>
  );
}
