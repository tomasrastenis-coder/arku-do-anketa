import { headers } from "next/headers";
import { requireIdentity } from "../../../cursor/identity.js";
import { listSubmissions } from "@/lib/submissions";
import { AtsakymaiView } from "./AtsakymaiView";

export const dynamic = "force-dynamic";

export default async function AtsakymaiPage() {
  const identity = await requireIdentity(await headers());
  if (identity instanceof Response) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16">
        <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="font-[family-name:var(--font-serif)] text-2xl text-[#0f2744]">Atsakymai</h1>
          <p className="mt-3 text-slate-600">Šį puslapį gali atidaryti tik prisijungęs programėlės savininkas.</p>
        </section>
      </main>
    );
  }

  const submissions = await listSubmissions();
  return <AtsakymaiView submissions={submissions} viewerName={identity.kind === "person" ? identity.name : identity.name} simulated={identity.simulated} />;
}
