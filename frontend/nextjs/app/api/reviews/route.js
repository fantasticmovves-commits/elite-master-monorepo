import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { API_BASE } from "@/lib/site-api";

export async function POST(request) {
  try {
    const body = await request.json();
    const res = await fetch(`${API_BASE}/reviews`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
      cache: "no-store",
    });

    const text = await res.text();
    let data;
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      data = { detail: text || "Upstream error" };
    }

    if (res.ok) {
      try {
        revalidateTag("reviews");
        revalidatePath("/reviews");
        revalidatePath("/ru/reviews");
      } catch {
        // ignore cache errors
      }
    }

    return NextResponse.json(data, { status: res.status });
  } catch (err) {
    return NextResponse.json(
      { detail: err?.message || "Failed to forward review" },
      { status: 502 }
    );
  }
}
