// src/app/api/tavus/conversation/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";

const API_KEY = "a8d518cfba7744aca0348524e5f5378b";

type Params = { params: { id: string } };

export async function DELETE(_req: NextRequest, { params }: Params) {
  const { id } = params;

  const resp = await fetch(`https://tavusapi.com/v2/conversations/${id}`, {
    method: "DELETE",
    headers: {
      "x-api-key": API_KEY,
      "Content-Type": "application/json",
    },
    // If you're on the Edge runtime and the API needs Node fetch features:
    // cache: "no-store",
  });

  if (!resp.ok) {
    const errText = await resp.text();
    return NextResponse.json({ error: errText }, { status: resp.status });
  }

  // Many DELETEs return 204 No Content; handle that safely
  const text = await resp.text();
  let body: unknown = null;
  if (text) {
    try { body = JSON.parse(text); } catch { body = text; }
  }

  return NextResponse.json(body ?? { ok: true });
}

// Optional (pick one if needed):
// export const runtime = "nodejs"; // if the API lib isn’t Edge-safe
// export const dynamic = "force-dynamic"; // if you see caching issues
