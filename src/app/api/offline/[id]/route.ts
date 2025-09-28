// src/app/api/offline/[id]/route.ts
export const maxDuration = 60;

import { NextRequest, NextResponse } from "next/server";

export async function GET(_req: NextRequest, ctx: any) {
  // Read the cookie from the incoming request (type-safe in route handlers)
  const token = _req.cookies.get("serviceToken")?.value;

  const { id } = ctx.params as { id: string };

  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const res = await fetch(
      `https://ymv7aqlhlfdtgbeieqmu3q4sbe.srv.us/api/v1/media/textbooks/${id}/download-url`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      }
    );

    if (!res.ok) {
      const errText = await res.text();
      return NextResponse.json({ error: errText }, { status: res.status });
    }

    const data = await res.json();
    return NextResponse.json(data, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// If needed for compat with libs using Node APIs:
// export const runtime = "nodejs";
