import { clearSessionCookie, sameOriginRequest } from "@/lib/admin-session";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!sameOriginRequest(request)) {
    return Response.json({ error: "Užklausa atmesta." }, { status: 403 });
  }
  return Response.json(
    { ok: true },
    {
      headers: {
        "cache-control": "private, no-store",
        "set-cookie": clearSessionCookie(request),
      },
    },
  );
}
