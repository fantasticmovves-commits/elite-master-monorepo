import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

export async function POST(request) {
  const secret = process.env.REVALIDATE_SECRET || "";
  const headerSecret = request.headers.get("x-revalidate-secret") || "";

  if (secret && headerSecret !== secret) {
    return NextResponse.json({ ok: false, error: "Invalid secret" }, { status: 401 });
  }

  let body = {};
  try {
    body = await request.json();
  } catch {}

  const slug = String(body.slug || "").replace(/^\/+|\/+$/g, "");
  const type = body.type || "page";

  if (type === "blog") {
    revalidateTag("blog");
    revalidatePath("/blog");
    if (slug) {
      revalidateTag(`post:${slug}`);
      revalidatePath(`/blog/${slug}`);
    }
  } else if (type === "settings") {
    revalidateTag("settings");
    revalidatePath("/", "layout");
  } else {
    revalidateTag("pages");
    if (slug === "home" || !slug) {
      revalidatePath("/");
    } else {
      revalidateTag(`page:${slug}`);
      revalidatePath(`/${slug}`);
    }
  }

  revalidatePath("/sitemap.xml");
  return NextResponse.json({ ok: true, revalidated: true, type, slug: slug || "home" });
}
