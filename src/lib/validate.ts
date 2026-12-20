import {
  QUESTIONS,
  PART1_FIELDS,
  isVisible,
  type FormState,
} from "./form";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const PART1_IDS = new Set(PART1_FIELDS.map((field) => field.id));
const QUESTION_IDS = new Set(QUESTIONS.map((question) => question.id));
const MAX_PART1_LENGTH = 500;
const MAX_ANSWER_LENGTH = 4000;

function isFiniteNumber(value: string): boolean {
  if (value.trim() === "") return false;
  const n = Number(value.replace(",", "."));
  return Number.isFinite(n);
}

export function validateForm(state: FormState): Record<string, string> {
  const errors: Record<string, string> = {};

  for (const field of PART1_FIELDS) {
    const value = (state.part1[field.id] ?? "").trim();
    if (!value) {
      errors[field.id] = "Šis laukas privalomas.";
      continue;
    }
    if (value.length > MAX_PART1_LENGTH) {
      errors[field.id] = "Tekstas per ilgas.";
      continue;
    }
    if (field.kind === "number" || field.kind === "result") {
      if (!isFiniteNumber(value)) {
        errors[field.id] = "Įrašykite skaičių.";
      } else if (field.min !== undefined && Number(value.replace(",", ".")) < field.min) {
        errors[field.id] = "Skaičius negali būti neigiamas.";
      } else if (field.kind === "number" && field.id === "1.5" && !Number.isInteger(Number(value))) {
        errors[field.id] = "Įrašykite sveikąjį skaičių.";
      }
    }
    if (field.kind === "date" && !DATE_RE.test(value)) {
      errors[field.id] = "Įrašykite datą.";
    }
    if (field.kind === "result" && state.part1ResultKind !== "pelnas" && state.part1ResultKind !== "nuostolis") {
      errors[field.id] = "Pasirinkite, ar tai pelnas, ar nuostolis.";
    }
  }

  for (const question of QUESTIONS) {
    if (!isVisible(question, state.answers)) continue;
    if (question.kind === "checkbox") {
      if (question.required && !state.confirmed) {
        errors[question.id] = "Patvirtinkite, kad pateikta informacija teisinga.";
      }
      continue;
    }
    const value = (state.answers[question.id] ?? "").trim();
    if (question.required && !value) {
      errors[question.id] = "Šis klausimas privalomas.";
      continue;
    }
    if (!value) continue;
    if (value.length > MAX_ANSWER_LENGTH) {
      errors[question.id] = "Tekstas per ilgas.";
      continue;
    }
    if (question.email && !EMAIL_RE.test(value)) {
      errors[question.id] = "Įrašykite teisingą el. pašto adresą.";
    }
    if (question.kind === "number") {
      if (!isFiniteNumber(value)) {
        errors[question.id] = "Įrašykite skaičių.";
      } else if (question.minExclusive !== undefined && Number(value.replace(",", ".")) <= question.minExclusive) {
        errors[question.id] = "Suma turi būti didesnė už 0.";
      }
    }
    if (question.kind === "date" && !DATE_RE.test(value)) {
      errors[question.id] = "Įrašykite datą.";
    }
    if (question.kind === "yesno" && value !== "Taip" && value !== "Ne") {
      errors[question.id] = "Pasirinkite Taip arba Ne.";
    }
    if (question.kind === "choice" && question.options && !question.options.includes(value)) {
      errors[question.id] = "Pasirinkite vieną iš variantų.";
    }
  }

  return errors;
}

export function parseIncomingState(body: unknown): FormState | null {
  if (!body || typeof body !== "object") return null;
  const raw = body as Record<string, unknown>;
  if (!raw.part1 || typeof raw.part1 !== "object") return null;
  if (!raw.answers || typeof raw.answers !== "object") return null;
  const part1Entries = Object.entries(raw.part1 as Record<string, unknown>);
  if (part1Entries.length > PART1_FIELDS.length) return null;
  const part1: Record<string, string> = {};
  for (const [key, value] of part1Entries) {
    if (!PART1_IDS.has(key) || typeof value !== "string") return null;
    if (value.length > MAX_PART1_LENGTH) return null;
    part1[key] = value;
  }
  const answerEntries = Object.entries(raw.answers as Record<string, unknown>);
  if (answerEntries.length > QUESTIONS.length) return null;
  const answers: Record<string, string> = {};
  for (const [key, value] of answerEntries) {
    if (!QUESTION_IDS.has(key) || typeof value !== "string") return null;
    if (value.length > MAX_ANSWER_LENGTH) return null;
    answers[key] = value;
  }
  const kind = raw.part1ResultKind;
  if (kind !== "pelnas" && kind !== "nuostolis" && kind !== "") return null;
  const klientas = raw.klientas === "arku" ? "arku" : null;
  return {
    klientas,
    part1,
    part1ResultKind: kind,
    answers,
    confirmed: raw.confirmed === true,
  };
}
