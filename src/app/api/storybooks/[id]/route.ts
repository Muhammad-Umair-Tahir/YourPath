// src/app/api/storybooks/[id]/route.ts
export const maxDuration = 60; // free Vercel plan timeout safeguard

import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  _req: NextRequest,
  ctx: { params: Record<string, string | string[]> }
) {
  try {
    // Read cookie safely
    const token = cookies().get("serviceToken")?.value;
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Normalize id
    const { id } = ctx.params as { id: string };
    if (!id) {
      return NextResponse.json({ error: "Missing id" }, { status: 400 });
    }

    // Fetch storybook content
    const res = await fetch(
      `https://ymv7aqlhlfdtgbeieqmu3q4sbe.srv.us/api/v1/media/storybooks/${id}/content`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      }
    );

    if (!res.ok) {
      const errText = await res.text();
      return NextResponse.json(
        { error: errText || "Upstream error" },
        { status: res.status }
      );
    }

    // Safely parse JSON (handle empty or invalid bodies)
    const text = await res.text();
    let data: unknown = {};
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = { raw: text };
      }
    }

    return NextResponse.json(data, { status: 200 });
  } catch (err) {
    console.error("Storybooks API error:", err);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

// Uncomment if you rely on Node-only libraries:
// export const runtime = "nodejs";
