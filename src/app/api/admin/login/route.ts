import {
  adminKeyMatches,
  createAdminSessionValue,
  sameOriginRequest,
  sessionCookie,
} from "@/lib/admin-session";
import { submissionsTokenConfigured } from "@/lib/api-token";
import { clientIp, hitRateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!sameOriginRequest(request)) {
    return Response.json({ error: "Užklausa atmesta." }, { status: 403 });
  }
  if (!submissionsTokenConfigured()) {
    return Response.json({ error: "Administratoriaus raktas nesukonfigūruotas." }, { status: 503 });
  }

  const limited = await hitRateLimit(`login:${clientIp(request)}`, 10, 15 * 60);
  if (limited) {
    return Response.json({ error: "Per daug bandymų. Palaukite ir bandykite vėliau." }, { status: 429 });
  }

  let key = "";
  try {
    const body = (await request.json()) as { key?: unknown };
    key = typeof body.key === "string" ? body.key.trim() : "";
  } catch {
    return Response.json({ error: "Neteisingi duomenys." }, { status: 400 });
  }
  if (key.length > 200) {
    return Response.json({ error: "Neteisingas administratoriaus raktas." }, { status: 401 });
  }

  if (!adminKeyMatches(key)) {
    return Response.json({ error: "Neteisingas administratoriaus raktas." }, { status: 401 });
  }

  const value = await createAdminSessionValue();
  return Response.json(
    { ok: true },
    {
      headers: {
        "cache-control": "private, no-store",
        "set-cookie": sessionCookie(value, request, 60 * 60 * 12),
      },
    },
  );
}
