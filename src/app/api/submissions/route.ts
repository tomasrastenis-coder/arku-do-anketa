import { requireIdentity } from "../../../../cursor/identity.js";
import { listSubmissions, saveSubmission } from "@/lib/submissions";
import { parseIncomingState, validateForm } from "@/lib/validate";

export const dynamic = "force-dynamic";

const MAX_BODY = 80_000;

export async function POST(request: Request) {
  const length = Number(request.headers.get("content-length") ?? "0");
  if (length > MAX_BODY) {
    return Response.json({ error: "Per didelė užklausa." }, { status: 413 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Neteisingas JSON." }, { status: 400 });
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
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;

  const submissions = await listSubmissions();
  return Response.json(
    { submissions },
    { headers: { "cache-control": "private, no-store" } },
  );
}
