import { BASE_URL } from "@/services/api";

export async function forwardPrivatePost(
  request: Request,
  endpoint: "" | "/top"
): Promise<Response> {
  const privateId = process.env.HEROES_PRIVATE_ID;
  if (!privateId) {
    return Response.json(
      { error: "Configura HEROES_PRIVATE_ID no ficheiro .env.local." },
      { status: 500 }
    );
  }

  const response = await fetch(
    `${BASE_URL}/users/${encodeURIComponent(privateId)}${endpoint}`,
    {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(await request.json()),
      cache: "no-store",
    }
  );

  return new Response(await response.text(), {
    status: response.status,
    headers: {
      "Content-Type": response.headers.get("content-type") ?? "application/json",
    },
  });
}
