import {NextResponse} from "next/server";

const API_KEY = "a8d518cfba7744aca0348524e5f5378b";

export async function DELETE(req: Request, props: {params: {id: string}}) {
  try {
    const {id} = await props.params;

    const resp = await fetch(`https://tavusapi.com/v2/conversations/${id}`, {
      method: "DELETE",
      headers: {
        "x-api-key": `${API_KEY}`,
        "Content-Type": "application/json",
      },
    });

    if (!resp.ok) {
      const err = await resp.text();
      return NextResponse.json({error: err}, {status: resp.status});
    }

    const data = await resp.json();
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({error: "Internal Server Error"}, {status: 500});
  }
}
