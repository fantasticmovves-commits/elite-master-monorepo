import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";

export async function POST(request) {
  const secret = process.env.REVALIDATE_SECRET;
  if (secret) {
    const auth = request.headers.get("authorization") || "";
    const token = auth.startsWith("Bearer ")
      ? auth.slice(7).trim()
      : request.headers.get("x-revalidate-secret") || "";
    if (token !== secret) {
      return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
    }
  }

  let body = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const paths = Array.isArray(body.paths) ? body.paths : body.path ? [body.path] : [];
  const tags = Array.isArray(body.tags) ? body.tags : body.tag ? [body.tag] : ["pages", "blog", "settings"];

  for (const tag of tags) {
    if (typeof tag === "string" && tag.trim()) {
      revalidateTag(tag.trim());
    }
  }

  for (const p of paths) {
    if (typeof p === "string" && p.startsWith("/")) {
      revalidatePath(p);
    }
  }

  return NextResponse.json({
    ok: true,
    revalidatedPaths: paths,
    revalidatedTags: tags,
  });
}
