import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

export async function POST(request) {
  const secret = (process.env.REVALIDATE_SECRET || "").trim();
  const headerSecret = (request.headers.get("x-revalidate-secret") || "").trim();

  let body = {};
  try {
    body = await request.json();
  } catch {}

  const bodySecret = String(body?.secret || "").trim();
  if (secret && headerSecret !== secret && bodySecret !== secret) {
    return NextResponse.json({ ok: false, error: "Invalid secret" }, { status: 401 });
  }

  const slug = String(body?.slug || "").replace(/^\/+|\/+$/g, "");
  const type = body?.type || "page";
  const paths = Array.isArray(body?.paths) ? body.paths : [];

  try {
    if (type === "blog") {
      revalidateTag("blog");
      revalidatePath("/blog");
      revalidatePath("/ru/blog");
      if (slug) {
        revalidateTag(`post:${slug}`);
        revalidatePath(`/blog/${slug}`);
        revalidatePath(`/ru/blog/${slug}`);
      }
    } else if (type === "settings") {
      revalidateTag("settings");
      revalidatePath("/", "layout");
    } else {
      revalidateTag("pages");
      revalidateTag("settings");
      if (slug === "home" || !slug) {
        revalidatePath("/");
        revalidatePath("/ru");
      } else {
        revalidateTag(`page:${slug}`);
        revalidatePath(`/${slug}`);
        revalidatePath(`/ru/${slug}`);
      }
    }

    for (const p of paths) {
      if (typeof p === "string" && p.startsWith("/")) {
        revalidatePath(p);
      }
    }

    revalidatePath("/sitemap.xml");
    return NextResponse.json({
      ok: true,
      revalidated: true,
      type,
      slug: slug || "home",
      pathsCount: paths.length,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: String(err?.message || err) },
      { status: 500 }
    );
  }
}
