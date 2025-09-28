// src/app/api/offline/[id]/route.ts
export const maxDuration = 60;

import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export async function GET(_req: NextRequest, ctx: any) {
  // Read cookie via next/headers (type-safe and stable across Next versions)
  const cookieStore = await cookies();
  const token = cookieStore.get("serviceToken")?.value;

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

// Uncomment if you rely on Node-specific APIs or edge-unsafe libs:
// export const runtime = "nodejs";
// If you ever hit caching surprises during dev, you can also add:
// export const dynamic = "force-dynamic";
