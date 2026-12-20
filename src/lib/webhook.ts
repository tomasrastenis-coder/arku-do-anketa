import type { NotificationResult } from "./notify";

function env(name: string): string {
  return process.env[name]?.trim() ?? "";
}

export type WebhookBody = {
  event: "submission_created";
  id: string;
  submittedAt: string;
  submittedAtIso: string;
};

export function buildWebhookBody(input: {
  id: string;
  submittedAtVilnius: string;
  submittedAtIso: string;
}): WebhookBody {
  return {
    event: "submission_created",
    id: input.id,
    submittedAt: input.submittedAtVilnius,
    submittedAtIso: input.submittedAtIso,
  };
}

export async function sendSubmissionWebhook(body: WebhookBody): Promise<NotificationResult> {
  const secret = env("WEBHOOK_SECRET");
  const url = env("WEBHOOK_URL");
  if (!secret || !url) {
    return { status: "not_configured" };
  }

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return { status: "error", detail: "Neteisingas webhook URL" };
  }
  const localDev = parsed.hostname === "127.0.0.1" || parsed.hostname === "localhost";
  if (parsed.protocol !== "https:" && !(localDev && parsed.protocol === "http:")) {
    return { status: "error", detail: "Webhook URL turi būti HTTPS" };
  }

  try {
    const response = await fetch(parsed, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secret}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) {
      return { status: "error", detail: `Webhook HTTP ${response.status}` };
    }
    return { status: "sent" };
  } catch (error) {
    const detail = error instanceof Error ? error.message : "Webhook klaida";
    return { status: "error", detail };
  }
}
