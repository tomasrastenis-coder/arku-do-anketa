import { createHash, timingSafeEqual } from "node:crypto";

function digest(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

export function submissionsTokenConfigured(): boolean {
  return (process.env.SUBMISSIONS_API_TOKEN?.trim() ?? "") !== "";
}

export function tokenMatches(provided: string, expected: string): boolean {
  return timingSafeEqual(digest(provided), digest(expected));
}

export function bearerMatchesSubmissionsToken(header: string | null): boolean {
  const expected = process.env.SUBMISSIONS_API_TOKEN?.trim() ?? "";
  if (!expected || !header) return false;
  const match = /^Bearer\s+(.+)$/i.exec(header.trim());
  if (!match) return false;
  const provided = match[1]?.trim() ?? "";
  if (!provided) return false;
  return tokenMatches(provided, expected);
}
