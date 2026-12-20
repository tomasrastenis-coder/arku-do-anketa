import { sql } from "./db";

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (forwarded) return forwarded.slice(0, 80);
  return "unknown";
}

export async function hitRateLimit(bucket: string, limit: number, windowSeconds: number): Promise<boolean> {
  const now = new Date();
  const reset = new Date(now.getTime() + windowSeconds * 1000);
  const rows = await sql<{ count: number; reset_at: string | Date }>(
    `insert into rate_limits (bucket, count, reset_at)
     values ($1, 1, $2)
     on conflict (bucket) do update set
       count = case when rate_limits.reset_at <= $3 then 1 else rate_limits.count + 1 end,
       reset_at = case when rate_limits.reset_at <= $3 then $2 else rate_limits.reset_at end
     returning count, reset_at`,
    [bucket, reset.toISOString(), now.toISOString()],
  );
  return (rows[0]?.count ?? 1) > limit;
}
