import { requestIsAdmin } from "@/lib/admin-session";
import { clientIp, hitRateLimit } from "@/lib/rate-limit";
import { listSubmissions, saveSubmission } from "@/lib/submissions";
import { parseIncomingState, validateForm } from "@/lib/validate";

export const dynamic = "force-dynamic";

const MAX_BODY = 80_000;

class BodyTooLargeError extends Error {}

async function readJsonBody(request: Request): Promise<unknown> {
  const declared = request.headers.get("content-length");
  if (declared !== null && declared !== "") {
    const length = Number(declared);
    if (!Number.isFinite(length) || length > MAX_BODY) {
      throw new BodyTooLargeError();
    }
  }

  if (!request.body) {
    throw new SyntaxError("empty");
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_BODY) {
      await reader.cancel();
      throw new BodyTooLargeError();
    }
    chunks.push(value);
  }

  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return JSON.parse(new TextDecoder().decode(bytes));
}

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return Response.json({ error: "Neteisingas užklausos tipas." }, { status: 415 });
  }

  const ip = clientIp(request);
  const ipLimited = await hitRateLimit(`submit-ip:${ip}`, 5, 15 * 60);
  const globalLimited = await hitRateLimit("submit-global", 50, 60 * 60);
  if (ipLimited || globalLimited) {
    return Response.json(
      { error: "Per daug anketų iš šio ryšio. Palaukite ir bandykite vėliau." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await readJsonBody(request);
  } catch (error) {
    if (error instanceof BodyTooLargeError) {
      return Response.json({ error: "Per didelė užklausa." }, { status: 413 });
    }
    return Response.json({ error: "Neteisingas JSON." }, { status: 400 });
  }

  if (body && typeof body === "object" && "company_website" in body) {
    const trap = (body as { company_website?: unknown }).company_website;
    if (typeof trap !== "string" || trap.trim() !== "") {
      return Response.json({ ok: true, id: "ignored", submittedAtVilnius: "" });
    }
  }

  const state = parseIncomingState(body);
  if (!state) {
    return Response.json({ error: "Neteisingi anketos duomenys." }, { status: 400 });
  }

  const errors = validateForm(state);
  if (Object.keys(errors).length > 0) {
    return Response.json({ error: "Patikrinkite privalomus laukus.", errors }, { status: 400 });
  }

  const identityHeader = request.headers.get("x-cursor-identity-v2") || request.headers.get("x-cursor-identity");
  let stage: string | null = null;
  if (identityHeader) {
    const { getIdentity } = await import("../../../../cursor/identity.js");
    const identity = await getIdentity(request);
    if (identity.verified) stage = identity.stage ?? null;
  }

  try {
    const saved = await saveSubmission(state, stage);
    return Response.json(
      { ok: true, id: saved.id, submittedAtVilnius: saved.submittedAtVilnius },
      { headers: { "cache-control": "private, no-store" } },
    );
  } catch {
    return Response.json({ error: "Nepavyko išsaugoti anketos. Bandykite dar kartą." }, { status: 500 });
  }
}

export async function GET(request: Request) {
  if (!(await requestIsAdmin(request))) {
    return Response.json({ error: "Unauthorized." }, { status: 401, headers: { "cache-control": "private, no-store" } });
  }

  const submissions = await listSubmissions();
  return Response.json(
    { submissions },
    { headers: { "cache-control": "private, no-store" } },
  );
}
