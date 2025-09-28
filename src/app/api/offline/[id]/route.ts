export const maxDuration = 60; // this is for the chatbot api request timeout; It is because we are on the free plan of vercel.
import {cookies} from "next/headers";
import {NextRequest, NextResponse} from "next/server";

export async function GET(req: NextRequest, {params}: {params: {id: string}}) {
  const cookie = await cookies();
  const token = cookie.get("serviceToken")?.value;
  const {id} = await params;

  try {
    const res = await fetch(
      `https://ymv7aqlhlfdtgbeieqmu3q4sbe.srv.us/api/v1/media/textbooks/${id}/download-url`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      },
    );

    const data = await res.json();

    return NextResponse.json(data, {status: 200});
  } catch (error) {
    return NextResponse.json({error: error}, {status: 500});
  }
}
