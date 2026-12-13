import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";

function isAuthorized(req) {
  const secret = (process.env.REVALIDATE_SECRET || "").trim();
  if (!secret) return true;

  const authHeader = (req.headers.get("authorization") || "").trim();
  const bearerToken = authHeader.toLowerCase().startsWith("bearer ")
    ? authHeader.slice(7).trim()
    : "";
  const customHeader = (req.headers.get("x-revalidate-secret") || "").trim();

  return bearerToken === secret || customHeader === secret;
}

export async function POST(req) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  let body = {};
  try {
    body = await req.json();
  } catch {
    body = {};
  }

  const paths = Array.isArray(body?.paths) ? body.paths : [];
  const tags = Array.isArray(body?.tags) ? body.tags : [];

  for (const p of paths) {
    if (typeof p === "string" && p.startsWith("/")) {
      revalidatePath(p);
    }
  }

  for (const t of tags) {
    if (typeof t === "string" && t.trim()) {
      revalidateTag(t.trim());
    }
  }

  if (!paths.length && !tags.length) {
    revalidatePath("/", "layout");
  }

  return NextResponse.json({ ok: true, revalidatedPaths: paths, revalidatedTags: tags });
}
