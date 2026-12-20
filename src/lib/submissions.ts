import { randomUUID } from "node:crypto";
import { sql } from "./db";
import {
  PART1_FIELDS,
  QUESTIONS,
  formatPart1Value,
  isVisible,
  originalPart1Value,
  part1Changed,
  type FormState,
} from "./form";
import { sendSubmissionEmail, type NotificationStatus } from "./notify";
import { buildWebhookBody, sendSubmissionWebhook } from "./webhook";

export type AnswerRecord = {
  id: string;
  question: string;
  wordField: string;
  value: string;
};

export type Part1Change = {
  id: string;
  label: string;
  wordField: string;
  original: string;
  submitted: string;
};

export type SubmissionPayload = {
  answers: AnswerRecord[];
  part1Changes: Part1Change[];
  part1UnchangedCount: number;
};

export type SubmissionRecord = {
  id: string;
  submittedAt: string;
  submittedAtVilnius: string;
  clientName: string;
  submitterName: string;
  payload: SubmissionPayload;
  notificationStatus: NotificationStatus;
  notificationDetail: string | null;
  webhookStatus: NotificationStatus;
  webhookDetail: string | null;
  stage: string | null;
};

function vilniusNow(): { iso: string; label: string } {
  const now = new Date();
  const label = new Intl.DateTimeFormat("lt-LT", {
    timeZone: "Europe/Vilnius",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(now);
  return { iso: now.toISOString(), label };
}

export function buildPayload(state: FormState): SubmissionPayload {
  const answers: AnswerRecord[] = [];
  const part1Changes: Part1Change[] = [];

  for (const field of PART1_FIELDS) {
    const submitted = formatPart1Value(state, field);
    answers.push({
      id: field.id,
      question: field.label,
      wordField: field.wordField,
      value: submitted,
    });
    if (part1Changed(state, field)) {
      part1Changes.push({
        id: field.id,
        label: field.label,
        wordField: field.wordField,
        original: originalPart1Value(field, state.klientas),
        submitted,
      });
    }
  }

  for (const question of QUESTIONS) {
    if (!isVisible(question, state.answers)) continue;
    const value =
      question.kind === "checkbox"
        ? state.confirmed
          ? "Tvirtinu, kad pateikta informacija teisinga"
          : ""
        : (state.answers[question.id] ?? "").trim();
    answers.push({
      id: question.id,
      question: question.kind === "checkbox" ? "Patvirtinimas" : question.label,
      wordField: question.wordField,
      value,
    });
  }

  return {
    answers,
    part1Changes,
    part1UnchangedCount: PART1_FIELDS.length - part1Changes.length,
  };
}

export async function saveSubmission(state: FormState, stage: string | null): Promise<SubmissionRecord> {
  const id = randomUUID();
  const time = vilniusNow();
  const payload = buildPayload(state);
  const submitterName = `${(state.answers["11.1"] ?? "").trim()} ${(state.answers["11.2"] ?? "").trim()}`.trim();
  const clientName = (state.part1["1.1"] ?? "").trim();

  await sql(
    `insert into submissions
      (id, submitted_at, submitted_at_vilnius, submitter_name, payload, notification_status, notification_detail, webhook_status, webhook_detail, stage)
     values ($1, $2, $3, $4, $5::jsonb, $6, $7, $8, $9, $10)`,
    [id, time.iso, time.label, submitterName, JSON.stringify(payload), "pending", null, "pending", null, stage],
  );

  const notification = await sendSubmissionEmail({
    submitterName,
    submittedAtVilnius: time.label,
    changedCount: payload.part1Changes.length,
    reviewPath: "/atsakymai",
  });

  const webhook = await sendSubmissionWebhook(
    buildWebhookBody({
      id,
      submittedAtVilnius: time.label,
      submittedAtIso: time.iso,
    }),
  );

  await sql(
    `update submissions
     set notification_status = $2, notification_detail = $3, webhook_status = $4, webhook_detail = $5
     where id = $1`,
    [id, notification.status, notification.detail ?? null, webhook.status, webhook.detail ?? null],
  );

  return {
    id,
    submittedAt: time.iso,
    submittedAtVilnius: time.label,
    clientName,
    submitterName,
    payload,
    notificationStatus: notification.status,
    notificationDetail: notification.detail ?? null,
    webhookStatus: webhook.status,
    webhookDetail: webhook.detail ?? null,
    stage,
  };
}

type Row = {
  id: string;
  submitted_at: string | Date;
  submitted_at_vilnius: string;
  submitter_name: string;
  payload: SubmissionPayload | string;
  notification_status: NotificationStatus;
  notification_detail: string | null;
  webhook_status: NotificationStatus | null;
  webhook_detail: string | null;
  stage: string | null;
};

function parsePayload(payload: SubmissionPayload | string): SubmissionPayload {
  if (typeof payload === "string") return JSON.parse(payload) as SubmissionPayload;
  return payload;
}

function mapRow(row: Row): SubmissionRecord {
  return {
    id: row.id,
    submittedAt: typeof row.submitted_at === "string" ? row.submitted_at : row.submitted_at.toISOString(),
    submittedAtVilnius: row.submitted_at_vilnius,
    clientName: parsePayload(row.payload).answers.find((answer) => answer.id === "1.1")?.value?.trim() || row.submitter_name,
    submitterName: row.submitter_name,
    payload: parsePayload(row.payload),
    notificationStatus: row.notification_status,
    notificationDetail: row.notification_detail,
    webhookStatus: row.webhook_status ?? "not_configured",
    webhookDetail: row.webhook_detail,
    stage: row.stage,
  };
}

export async function getSubmission(id: string): Promise<SubmissionRecord | null> {
  const rows = await sql<Row>(
    `select id, submitted_at, submitted_at_vilnius, submitter_name, payload, notification_status, notification_detail, webhook_status, webhook_detail, stage
     from submissions
     where id = $1`,
    [id],
  );
  return rows[0] ? mapRow(rows[0]) : null;
}

export async function listSubmissions(): Promise<SubmissionRecord[]> {
  const rows = await sql<Row>(
    `select id, submitted_at, submitted_at_vilnius, submitter_name, payload, notification_status, notification_detail, webhook_status, webhook_detail, stage
     from submissions
     order by submitted_at desc`,
  );
  return rows.map(mapRow);
}
