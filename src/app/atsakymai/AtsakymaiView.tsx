"use client";

import type { SubmissionRecord } from "@/lib/submissions";

function emailStatusLabel(status: SubmissionRecord["notificationStatus"]) {
  if (status === "sent") return "Išsiųsta";
  if (status === "not_configured") return "El. paštas nesukonfigūruotas";
  if (status === "error") return "Klaida siunčiant";
  return status;
}

function webhookStatusLabel(status: SubmissionRecord["webhookStatus"]) {
  if (status === "sent") return "Išsiųsta";
  if (status === "not_configured") return "Webhook nesukonfigūruotas";
  if (status === "error") return "Klaida siunčiant";
  return status;
}

export function AtsakymaiView({
  submissions,
  viewerName,
  simulated,
}: {
  submissions: SubmissionRecord[];
  viewerName: string;
  simulated: boolean;
}) {
  function downloadAll() {
    const blob = new Blob([JSON.stringify({ submissions }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "arku-do-atsakymai.json";
    link.click();
    URL.revokeObjectURL(url);
  }

  function downloadOne(submission: SubmissionRecord) {
    const blob = new Blob([JSON.stringify(submission, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `arku-do-${submission.id}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen bg-[#eef2f6]">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-700">Drautoda</p>
            <h1 className="font-[family-name:var(--font-serif)] text-2xl text-[#0f2744]">Vadovaujančių asmenų anketa</h1>
            <p className="mt-1 text-sm text-slate-600">Pateiktos anketos</p>
            <p className="mt-1 text-sm text-slate-500">
              Peržiūri: {viewerName || "savininkas"}
              {simulated ? " (vietinė peržiūra, simuliuotas prisijungimas)" : ""}
            </p>
          </div>
          <button
            type="button"
            onClick={downloadAll}
            className="rounded-full bg-[#0f2744] px-4 py-2 text-sm font-semibold text-white"
          >
            Atsisiųsti JSON
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-5 px-4 py-8">
        {submissions.length === 0 ? (
          <section className="rounded-3xl border border-slate-200 bg-white p-8 text-slate-600 shadow-sm">
            Kol kas nėra pateiktų anketų.
          </section>
        ) : null}

        {submissions.map((submission) => (
          <article key={submission.id} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-[#0f2744]">{submission.clientName || submission.submitterName}</h2>
                <p className="text-sm text-slate-600">Pateikė: {submission.submitterName}</p>
                <p className="text-sm text-slate-500">{submission.submittedAtVilnius} (Europe/Vilnius)</p>
                <p className="mt-1 text-sm text-slate-600">
                  El. paštas: {emailStatusLabel(submission.notificationStatus)}
                  {submission.notificationDetail ? ` · ${submission.notificationDetail}` : ""}
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  Webhook: {webhookStatusLabel(submission.webhookStatus)}
                  {submission.webhookDetail ? ` · ${submission.webhookDetail}` : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => downloadOne(submission)}
                className="rounded-full border border-slate-300 px-3 py-1.5 text-sm"
              >
                Atsisiųsti JSON
              </button>
            </div>

            {submission.payload.part1Changes.length > 0 ? (
              <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4">
                <h3 className="text-sm font-semibold text-amber-950">
                  Pakeisti 1 dalies laukai ({submission.payload.part1Changes.length})
                </h3>
                <ul className="mt-3 space-y-2 text-sm">
                  {submission.payload.part1Changes.map((change) => (
                    <li key={change.id}>
                      <span className="font-medium">
                        {change.id} {change.label}:
                      </span>{" "}
                      <span className="text-slate-500 line-through">{change.original}</span>
                      {" → "}
                      <span className="font-medium text-amber-950">{change.submitted}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="mt-4 text-sm text-slate-500">1 dalies vieši duomenys nepakeisti.</p>
            )}

            <dl className="mt-5 divide-y divide-slate-100">
              {submission.payload.answers.map((answer) => (
                <div key={answer.id} className="grid gap-1 py-3 md:grid-cols-[7rem_1fr]">
                  <dt className="text-sm font-semibold text-teal-800">{answer.id}</dt>
                  <dd>
                    <p className="text-sm text-slate-700">{answer.question}</p>
                    <p className="mt-1 whitespace-pre-wrap text-sm font-medium text-[#0f2744]">{answer.value || "—"}</p>
                    <p className="mt-1 text-xs text-slate-400">{answer.wordField}</p>
                  </dd>
                </div>
              ))}
            </dl>
          </article>
        ))}
      </main>
    </div>
  );
}
