import {
  PART1_FIELDS,
  formatPart1Value,
  originalPart1Value,
  part1Changed,
  type FormState,
} from "./form";
import type { SubmissionPayload } from "./submissions";
import type { NotificationResult } from "./notify";

const DEFAULT_WEBHOOK_URL =
  "https://api2.cursor.sh/automations/webhook/7cc6ed8e-5287-5c15-9a06-22678c003311";

function env(name: string): string {
  return process.env[name]?.trim() ?? "";
}

export type WebhookPart1Field = {
  id: string;
  label: string;
  wordField: string;
  original: string;
  submitted: string;
  modified: boolean;
};

export type WebhookAnswer = {
  questionNumber: string;
  wordField: string;
  question: string;
  value: string;
};

export type WebhookBody = {
  id: string;
  submittedAt: string;
  submittedAtIso: string;
  clientName: string;
  submitterName: string;
  part1: WebhookPart1Field[];
  answers: Record<string, WebhookAnswer>;
};

export function buildWebhookBody(input: {
  id: string;
  submittedAtVilnius: string;
  submittedAtIso: string;
  submitterName: string;
  state: FormState;
  payload: SubmissionPayload;
}): WebhookBody {
  const part1 = PART1_FIELDS.map((field) => ({
    id: field.id,
    label: field.label,
    wordField: field.wordField,
    original: originalPart1Value(field),
    submitted: formatPart1Value(input.state, field),
    modified: part1Changed(input.state, field),
  }));

  const answers: Record<string, WebhookAnswer> = {};
  for (const answer of input.payload.answers) {
    if (answer.id.startsWith("1.")) continue;
    answers[answer.id] = {
      questionNumber: answer.id,
      wordField: answer.wordField,
      question: answer.question,
      value: answer.value,
    };
  }

  return {
    id: input.id,
    submittedAt: input.submittedAtVilnius,
    submittedAtIso: input.submittedAtIso,
    clientName: "ARKU kredito unija",
    submitterName: input.submitterName,
    part1,
    answers,
  };
}

function webhookUrl(): string {
  return env("WEBHOOK_URL") || DEFAULT_WEBHOOK_URL;
}

export async function sendSubmissionWebhook(body: WebhookBody): Promise<NotificationResult> {
  const secret = env("WEBHOOK_SECRET");
  if (!secret) {
    return { status: "not_configured" };
  }

  const url = webhookUrl();
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return { status: "error", detail: "Neteisingas webhook URL" };
  }
  if (parsed.protocol !== "https:" && parsed.hostname !== "127.0.0.1" && parsed.hostname !== "localhost") {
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
