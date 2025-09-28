// src/app/api/tavus/conversation/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";

const API_KEY = "a8d518cfba7744aca0348524e5f5378b";

// NOTE: widen the 2nd arg type to what Next expects
export async function DELETE(
  _req: NextRequest,
  ctx: { params: Record<string, string | string[]> }
) {
  const { id } = ctx.params as { id: string };

  const resp = await fetch(`https://tavusapi.com/v2/conversations/${id}`, {
    method: "DELETE",
    headers: {
      "x-api-key": API_KEY,
      "Content-Type": "application/json",
    },
    // cache: "no-store",
  });

  if (!resp.ok) {
    const errText = await resp.text();
    return NextResponse.json({ error: errText }, { status: resp.status });
  }

  // Handle 204-no-content safely
  const text = await resp.text();
  let body: unknown = null;
  if (text) {
    try { body = JSON.parse(text); } catch { body = text; }
  }
  return NextResponse.json(body ?? { ok: true });
}

// If the upstream lib isn’t Edge-safe, uncomment:
// export const runtime = "nodejs";
