import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

function checkSecret(request, body) {
  const expected = process.env.REVALIDATE_SECRET || "";
  if (!expected) return true;
  const headerSecret =
    request.headers.get("x-revalidate-secret") ||
    request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ||
    "";
  const urlSecret = new URL(request.url).searchParams.get("secret") || "";
  const bodySecret = body?.secret || "";
  return [headerSecret, urlSecret, bodySecret].includes(expected);
}

function purgeAll(paths = []) {
  try {
    revalidateTag("site-data");
    revalidateTag("reviews");
    revalidateTag("pages");
    revalidateTag("blog");
  } catch {
    // ignore tag errors if any
  }

  const defaultPaths = ["/", "/reviews", "/ru", "/ru/reviews"];
  const all = Array.from(new Set([...defaultPaths, ...(Array.isArray(paths) ? paths : [])]));
  for (const p of all) {
    if (typeof p === "string" && p.startsWith("/")) {
      try {
        revalidatePath(p);
      } catch {
        // ignore path errors
      }
    }
  }
  try {
    revalidatePath("/", "layout");
  } catch {
    // ignore layout revalidate errors
  }
}

export async function POST(request) {
  let body = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  if (!checkSecret(request, body)) {
    return NextResponse.json({ ok: false, detail: "Invalid revalidate secret" }, { status: 401 });
  }

  const paths = [];
  if (body?.path) paths.push(body.path);
  if (Array.isArray(body?.paths)) paths.push(...body.paths);
  if (body?.slug) {
    const clean = String(body.slug).replace(/^\/+/, "");
    paths.push(`/${clean}`, `/ru/${clean}`);
  }

  purgeAll(paths);
  return NextResponse.json({ revalidated: true, now: Date.now() });
}

export async function GET(request) {
  if (!checkSecret(request, {})) {
    return NextResponse.json({ ok: false, detail: "Invalid revalidate secret" }, { status: 401 });
  }
  const path = new URL(request.url).searchParams.get("path");
  purgeAll(path ? [path] : []);
  return NextResponse.json({ revalidated: true, now: Date.now() });
}
