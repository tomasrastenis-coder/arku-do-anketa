import { requestIsAdmin } from "@/lib/admin-session";
import { submissionsTokenConfigured } from "@/lib/api-token";
import { getSubmission } from "@/lib/submissions";

export const dynamic = "force-dynamic";

const ID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!submissionsTokenConfigured()) {
    return Response.json({ error: "API token is not configured." }, { status: 503 });
  }
  if (!(await requestIsAdmin(request))) {
    return Response.json({ error: "Unauthorized." }, { status: 401, headers: { "cache-control": "private, no-store" } });
  }

  const { id } = await context.params;
  if (!ID_RE.test(id)) {
    return Response.json({ error: "Not found." }, { status: 404 });
  }

  const submission = await getSubmission(id);
  if (!submission) {
    return Response.json({ error: "Not found." }, { status: 404 });
  }

  return Response.json(submission, { headers: { "cache-control": "private, no-store" } });
}
