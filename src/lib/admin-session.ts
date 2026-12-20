import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { sql } from "./db";
import { bearerMatchesSubmissionsToken, submissionsTokenConfigured, tokenMatches } from "./api-token";

export const ADMIN_COOKIE = "admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 12;

async function sessionSecret(): Promise<string> {
  const existing = await sql<{ value: string }>("select value from app_runtime where key = $1", ["session_secret"]);
  if (existing[0]?.value) return existing[0].value;
  const created = randomBytes(32).toString("hex");
  await sql(
    `insert into app_runtime (key, value) values ($1, $2)
     on conflict (key) do nothing`,
    ["session_secret", created],
  );
  const stored = await sql<{ value: string }>("select value from app_runtime where key = $1", ["session_secret"]);
  return stored[0]?.value ?? created;
}

function sign(secret: string, payload: string): string {
  return createHmac("sha256", secret).update(payload).digest("hex");
}

export async function createAdminSessionValue(): Promise<string> {
  const secret = await sessionSecret();
  const expires = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const nonce = randomBytes(16).toString("hex");
  const payload = `${expires}.${nonce}`;
  return `${payload}.${sign(secret, payload)}`;
}

export async function adminSessionValid(cookieHeader: string | null): Promise<boolean> {
  if (!cookieHeader) return false;
  const match = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${ADMIN_COOKIE}=`));
  if (!match) return false;
  const value = decodeURIComponent(match.slice(ADMIN_COOKIE.length + 1));
  const parts = value.split(".");
  if (parts.length !== 3) return false;
  const [expires, nonce, signature] = parts;
  if (!expires || !nonce || !signature) return false;
  if (!/^\d+$/.test(expires) || Number(expires) < Math.floor(Date.now() / 1000)) return false;
  const secret = await sessionSecret();
  const expected = sign(secret, `${expires}.${nonce}`);
  const left = Buffer.from(signature);
  const right = Buffer.from(expected);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

export function readCookie(request: Request): string | null {
  return request.headers.get("cookie");
}

export async function requestIsAdmin(request: Request): Promise<boolean> {
  if (!submissionsTokenConfigured()) return false;
  if (bearerMatchesSubmissionsToken(request.headers.get("authorization"))) return true;
  return adminSessionValid(readCookie(request));
}

export function adminKeyMatches(provided: string): boolean {
  const expected = process.env.SUBMISSIONS_API_TOKEN?.trim() ?? "";
  if (!expected || !provided) return false;
  return tokenMatches(provided, expected);
}

export function sessionCookie(value: string, request: Request, maxAge: number): string {
  const proto = request.headers.get("x-forwarded-proto") ?? new URL(request.url).protocol.replace(":", "");
  const published = (process.env.CURSOR_APP_ID?.trim() ?? "") !== "";
  const secure = proto === "https" || published;
  return [
    `${ADMIN_COOKIE}=${encodeURIComponent(value)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    secure ? "Secure" : "",
    `Max-Age=${maxAge}`,
  ]
    .filter(Boolean)
    .join("; ");
}

export function clearSessionCookie(request: Request): string {
  return sessionCookie("", request, 0);
}

export function sameOriginRequest(request: Request): boolean {
  const site = request.headers.get("sec-fetch-site");
  if (site === "same-origin" || site === "none") return true;
  if (site) return false;
  const origin = request.headers.get("origin");
  return Boolean(origin) && origin !== "null";
}
