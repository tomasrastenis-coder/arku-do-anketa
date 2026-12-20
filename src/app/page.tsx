import { Suspense } from "react";
import { Questionnaire } from "./Questionnaire";

export default function HomePage() {
  return (
    <Suspense fallback={<main className="mx-auto max-w-5xl px-4 py-16 text-slate-600">Kraunama anketa…</main>}>
      <Questionnaire />
    </Suspense>
  );
}
