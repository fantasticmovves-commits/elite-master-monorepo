import { NextResponse } from "next/server";

const BACKEND_ORIGIN = (
  process.env.BACKEND_URL ||
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  "https://elite-master-backend-production.up.railway.app"
).replace(/\/+$/, "");

async function proxyRequest(request, context) {
  const params = await context.params;
  const pathSegments = Array.isArray(params?.path) ? params.path : [];
  const search = request.nextUrl.search || "";
  const targetUrl = `${BACKEND_ORIGIN}/api/${pathSegments.join("/")}${search}`;

  const headers = new Headers();
  for (const [key, value] of request.headers.entries()) {
    const lower = key.toLowerCase();
    if (lower === "host" || lower === "connection" || lower === "content-length") continue;
    headers.set(key, value);
  }

  const method = request.method.toUpperCase();
  const hasBody = method !== "GET" && method !== "HEAD";
  const body = hasBody ? await request.arrayBuffer() : undefined;

  const upstreamRes = await fetch(targetUrl, {
    method,
    headers,
    body,
    redirect: "manual",
  });

  const respHeaders = new Headers();
  upstreamRes.headers.forEach((value, key) => {
    const lower = key.toLowerCase();
    if (lower === "content-encoding" || lower === "transfer-encoding" || lower === "connection") return;
    respHeaders.set(key, value);
  });

  const respBuf = await upstreamRes.arrayBuffer();
  return new NextResponse(respBuf, {
    status: upstreamRes.status,
    headers: respHeaders,
  });
}

export const GET = proxyRequest;
export const POST = proxyRequest;
export const PUT = proxyRequest;
export const PATCH = proxyRequest;
export const DELETE = proxyRequest;
export const OPTIONS = proxyRequest;
