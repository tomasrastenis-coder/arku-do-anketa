import { cookies } from "next/headers";
import { adminSessionValid } from "@/lib/admin-session";
import { listSubmissions } from "@/lib/submissions";
import { AdminLogin } from "./AdminLogin";
import { AtsakymaiView } from "./AtsakymaiView";

export const dynamic = "force-dynamic";

export default async function AtsakymaiPage() {
  const cookieStore = await cookies();
  const cookieHeader = cookieStore
    .getAll()
    .map((cookie) => `${cookie.name}=${cookie.value}`)
    .join("; ");
  const signedIn = await adminSessionValid(cookieHeader || null);
  if (!signedIn) {
    return <AdminLogin />;
  }

  const submissions = await listSubmissions();
  return <AtsakymaiView submissions={submissions} />;
}
