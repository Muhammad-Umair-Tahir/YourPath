import { NextResponse } from "next/server";

const API_KEY = "14bc782ce2c64c40abec96c2269555f1";

export async function POST(req: Request) {

  const resp = await fetch(`https://tavusapi.com/v2/conversations`, {
    method: "POST",
    headers: {
      "x-api-key": `${API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      persona_id: 'p2023828de22',
      replica_id: 'rf4703150052',
    }),
  });

  if (!resp.ok) {
    const err = await resp.text();
    return NextResponse.json({ error: err }, { status: resp.status });
  }

  const data = await resp.json();
  // Example: { conversation_url, conversation_id }
  return NextResponse.json(data);
}

