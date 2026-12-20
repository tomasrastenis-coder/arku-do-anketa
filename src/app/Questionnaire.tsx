"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  APP_SUBTITLE,
  APP_TITLE,
  INTRO,
  INTRO_ARKU,
  PART1_FIELDS,
  PART1_NOTE,
  PART1_NOTE_ARKU,
  PART7_NOTE,
  QUESTIONS,
  SECTIONS,
  baselineKind,
  baselineValue,
  clientPresetFromQuery,
  draftStorageKey,
  emptyFormState,
  isVisible,
  part1Changed,
  type FormState,
  type Question,
} from "@/lib/form";
import { validateForm } from "@/lib/validate";

function Pill({
  active,
  children,
  onClick,
}: {
  active: boolean;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
        active
          ? "border-teal-700 bg-teal-700 text-white shadow-sm"
          : "border-slate-300 bg-white text-slate-700 hover:border-teal-600 hover:text-teal-800"
      }`}
    >
      {children}
    </button>
  );
}

export function Questionnaire() {
  const searchParams = useSearchParams();
  const klientas = clientPresetFromQuery(searchParams.get("klientas"));
  const [state, setState] = useState<FormState>(() => emptyFormState(klientas));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [hydrated, setHydrated] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [done, setDone] = useState<{ id: string; time: string } | null>(null);
  const [activeSection, setActiveSection] = useState("1");
  const [companyWebsite, setCompanyWebsite] = useState("");

  useEffect(() => {
    const base = emptyFormState(klientas);
    try {
      const raw = localStorage.getItem(draftStorageKey(klientas));
      if (raw) {
        const parsed = JSON.parse(raw) as FormState;
        if (parsed?.part1 && parsed?.answers) {
          setState({
            ...base,
            ...parsed,
            klientas,
            part1: { ...base.part1, ...parsed.part1 },
          });
          setHydrated(true);
          return;
        }
      }
    } catch {
      /* ignore broken drafts */
    }
    setState(base);
    setHydrated(true);
  }, [klientas]);

  useEffect(() => {
    if (!hydrated || done) return;
    localStorage.setItem(draftStorageKey(state.klientas), JSON.stringify(state));
  }, [state, hydrated, done]);

  useEffect(() => {
    const nodes = SECTIONS.map((section) => document.getElementById(`dalis-${section.id}`)).filter(
      (node): node is HTMLElement => Boolean(node),
    );
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) setActiveSection(visible.target.id.replace("dalis-", ""));
      },
      { rootMargin: "-20% 0px -60% 0px", threshold: [0.15, 0.4] },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [hydrated, done]);

  const progress = useMemo(() => {
    const requiredVisible = QUESTIONS.filter((q) => q.required && isVisible(q, state.answers));
    const answered = requiredVisible.filter((q) =>
      q.kind === "checkbox" ? state.confirmed : Boolean((state.answers[q.id] ?? "").trim()),
    ).length;
    return Math.round((answered / Math.max(requiredVisible.length, 1)) * 100);
  }, [state]);

  function clearError(id: string) {
    setErrors((prev) => {
      if (!prev[id]) return prev;
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }

  function setPart1(id: string, value: string) {
    setState((prev) => ({ ...prev, part1: { ...prev.part1, [id]: value } }));
    clearError(id);
  }

  function setAnswer(id: string, value: string) {
    setState((prev) => ({ ...prev, answers: { ...prev.answers, [id]: value } }));
    clearError(id);
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const nextErrors = validateForm(state);
    setErrors(nextErrors);
    setSubmitError("");
    if (Object.keys(nextErrors).length > 0) {
      const first = Object.keys(nextErrors)[0];
      document.getElementById(`q-${first}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setSubmitting(true);
    try {
      const response = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...state, company_website: companyWebsite }),
      });
      const data = (await response.json()) as { ok?: boolean; id?: string; submittedAtVilnius?: string; error?: string; errors?: Record<string, string> };
      if (!response.ok || !data.ok) {
        if (data.errors) setErrors(data.errors);
        setSubmitError(data.error || "Nepavyko pateikti anketos.");
        return;
      }
      localStorage.removeItem(draftStorageKey(state.klientas));
      setDone({ id: data.id ?? "", time: data.submittedAtVilnius ?? "" });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setSubmitError("Nepavyko pateikti anketos. Patikrinkite ryšį ir bandykite dar kartą.");
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <main className="mx-auto flex min-h-screen max-w-2xl items-center px-4 py-16">
        <section className="w-full rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">Drautoda</p>
          <h1 className="mt-3 font-[family-name:var(--font-serif)] text-3xl text-[#0f2744]">
            Ačiū! Anketa sėkmingai pateikta.
          </h1>
          <p className="mt-4 text-slate-600">
            Jūsų atsakymai išsaugoti. Draudimo brokeris Tomas Rastenis juos peržiūrės ir susisieks dėl tolesnių
            žingsnių.
          </p>
          {done.time ? <p className="mt-3 text-sm text-slate-500">Pateikimo laikas: {done.time}</p> : null}
        </section>
      </main>
    );
  }

  const grouped = SECTIONS.filter((section) => section.id !== "1").map((section) => ({
    ...section,
    questions: QUESTIONS.filter((question) => question.section === section.id),
  }));

  return (
    <div className="min-h-screen pb-24">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-700">Drautoda · BUNDA</p>
            <h1 className="font-[family-name:var(--font-serif)] text-xl text-[#0f2744] md:text-2xl">
              {APP_TITLE}
            </h1>
            <p className="mt-1 text-sm text-slate-600">{APP_SUBTITLE}</p>
          </div>
        </div>
      </header>

      <div className="sticky top-0 z-20 border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-5xl px-4 py-3">
          <div className="mb-2 flex items-center justify-between text-xs text-slate-500">
            <span>Užpildyta privalomų klausimų</span>
            <span>{progress}%</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-slate-200">
            <div className="h-full rounded-full bg-teal-700 transition-all" style={{ width: `${progress}%` }} />
          </div>
          <nav className="mt-3 flex gap-2 overflow-x-auto pb-1">
            {SECTIONS.map((section) => (
              <a
                key={section.id}
                href={`#dalis-${section.id}`}
                className={`whitespace-nowrap rounded-full px-3 py-1 text-xs ${
                  activeSection === section.id ? "bg-[#0f2744] text-white" : "bg-slate-100 text-slate-600"
                }`}
              >
                {section.id}
              </a>
            ))}
          </nav>
        </div>
      </div>

      <main className="mx-auto max-w-5xl px-4 py-8">
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
          <p className="whitespace-pre-line text-base leading-7 text-slate-700">{klientas === "arku" ? INTRO_ARKU : INTRO}</p>
          <p className="mt-4 text-sm text-slate-500">Žymėjimas „*“ – privalomas klausimas.</p>
        </section>

        <form onSubmit={onSubmit} className="mt-6 space-y-6" noValidate>
          <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
            <label htmlFor="company_website">Svetainė</label>
            <input
              id="company_website"
              name="company_website"
              tabIndex={-1}
              autoComplete="off"
              value={companyWebsite}
              onChange={(event) => setCompanyWebsite(event.target.value)}
            />
          </div>
          <section id="dalis-1" className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
            <h2 className="font-[family-name:var(--font-serif)] text-2xl text-[#0f2744]">1. Draudėjo duomenys</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">{klientas === "arku" ? PART1_NOTE_ARKU : PART1_NOTE}</p>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {PART1_FIELDS.map((field) => {
                const changed = part1Changed(state, field);
                return (
                  <div
                    key={field.id}
                    id={`q-${field.id}`}
                    className={`rounded-2xl border p-4 ${changed ? "border-amber-300 bg-amber-50" : "border-slate-200 bg-slate-50"} ${
                      field.kind === "textarea" || field.kind === "result" ? "md:col-span-2" : ""
                    }`}
                  >
                    <div className="mb-2 flex items-start justify-between gap-3">
                      <label className="text-sm font-semibold text-[#0f2744]" htmlFor={`f-${field.id}`}>
                        {field.id} {field.label} *
                      </label>
                      {changed ? (
                        <span className="flex items-center gap-2">
                          <span className="rounded-full bg-amber-200 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-amber-900">
                            Pakeista
                          </span>
                          <button
                            type="button"
                            className="text-xs font-medium text-teal-800 underline"
                            onClick={() => {
                              setPart1(field.id, baselineValue(field, state.klientas));
                              if (field.kind === "result") {
                                setState((prev) => ({
                                  ...prev,
                                  part1ResultKind: baselineKind(field, state.klientas) || "",
                                }));
                              }
                              clearError(field.id);
                            }}
                          >
                            Atstatyti
                          </button>
                        </span>
                      ) : null}
                    </div>
                    {(field.helper || (klientas === "arku" && field.arkuHelper)) ? (
                      <p className="mb-2 text-xs text-slate-500">
                        {klientas === "arku" && field.arkuHelper ? field.arkuHelper : field.helper}
                      </p>
                    ) : null}
                    {field.kind === "textarea" ? (
                      <textarea
                        id={`f-${field.id}`}
                        rows={3}
                        placeholder={field.placeholder}
                        value={state.part1[field.id] ?? ""}
                        onChange={(event) => setPart1(field.id, event.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 outline-none focus:border-teal-700"
                      />
                    ) : (
                      <input
                        id={`f-${field.id}`}
                        type={field.kind === "date" ? "date" : field.kind === "number" || field.kind === "result" ? "number" : "text"}
                        placeholder={field.placeholder}
                        step={field.id === "1.5" ? "1" : "any"}
                        min={field.min}
                        value={state.part1[field.id] ?? ""}
                        onChange={(event) => setPart1(field.id, event.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 outline-none focus:border-teal-700"
                      />
                    )}
                    {field.kind === "result" ? (
                      <div className="mt-3 flex gap-2">
                        <Pill
                          active={state.part1ResultKind === "pelnas"}
                          onClick={() => {
                            setState((prev) => ({ ...prev, part1ResultKind: "pelnas" }));
                            clearError(field.id);
                          }}
                        >
                          Pelnas
                        </Pill>
                        <Pill
                          active={state.part1ResultKind === "nuostolis"}
                          onClick={() => {
                            setState((prev) => ({ ...prev, part1ResultKind: "nuostolis" }));
                            clearError(field.id);
                          }}
                        >
                          Nuostolis
                        </Pill>
                      </div>
                    ) : null}
                    {errors[field.id] ? <p className="mt-2 text-sm text-red-700">{errors[field.id]}</p> : null}
                  </div>
                );
              })}
            </div>
          </section>

          {grouped.map((section) => (
            <section
              key={section.id}
              id={`dalis-${section.id}`}
              className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-8"
            >
              <h2 className="font-[family-name:var(--font-serif)] text-2xl text-[#0f2744]">
                {QUESTIONS.find((q) => q.section === section.id)?.sectionTitle}
              </h2>
              {section.id === "7" ? <p className="mt-3 text-sm leading-6 text-slate-600">{PART7_NOTE}</p> : null}
              <div className="mt-6 space-y-6">
                {section.questions.map((question) => (
                  <QuestionBlock
                    key={question.id}
                    question={question}
                    visible={isVisible(question, state.answers)}
                    value={state.answers[question.id] ?? ""}
                    confirmed={state.confirmed}
                    error={errors[question.id]}
                    onChange={(value) => setAnswer(question.id, value)}
                    onConfirm={(confirmed) => {
                      setState((prev) => ({ ...prev, confirmed }));
                      if (confirmed) clearError("11.4");
                    }}
                  />
                ))}
              </div>
            </section>
          ))}

          {submitError ? <p className="text-sm text-red-700">{submitError}</p> : null}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="rounded-full bg-[#0f2744] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#1b3a5f] disabled:opacity-60"
            >
              {submitting ? "Pateikiama…" : "Pateikti anketą"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

function QuestionBlock({
  question,
  visible,
  value,
  confirmed,
  error,
  onChange,
  onConfirm,
}: {
  question: Question;
  visible: boolean;
  value: string;
  confirmed: boolean;
  error?: string;
  onChange: (value: string) => void;
  onConfirm: (value: boolean) => void;
}) {
  return (
    <div
      id={`q-${question.id}`}
      inert={!visible}
      aria-hidden={!visible}
      className={`grid transition-all duration-300 ${visible ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
    >
      <div className="overflow-hidden">
        <div className={`${question.showIf ? "rounded-2xl border border-teal-100 bg-teal-50/60 p-4" : ""}`}>
          {question.kind === "checkbox" ? (
            <div>
              <p className="text-sm leading-6 text-slate-700">{question.label}</p>
              <label className="mt-4 flex items-start gap-3 text-sm font-medium text-[#0f2744]">
                <input
                  type="checkbox"
                  checked={confirmed}
                  onChange={(event) => onConfirm(event.target.checked)}
                  className="mt-1 h-4 w-4 accent-teal-700"
                />
                <span>Tvirtinu, kad pateikta informacija teisinga *</span>
              </label>
            </div>
          ) : (
            <>
              <label className="block text-sm font-semibold leading-6 text-[#0f2744]" htmlFor={`f-${question.id}`}>
                {question.id} {question.label}
                {question.required ? " *" : ""}
              </label>
              {question.kind === "yesno" ? (
                <div className="mt-3 flex gap-2">
                  <Pill active={value === "Taip"} onClick={() => onChange("Taip")}>
                    Taip
                  </Pill>
                  <Pill active={value === "Ne"} onClick={() => onChange("Ne")}>
                    Ne
                  </Pill>
                </div>
              ) : null}
              {question.kind === "choice" ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {question.options?.map((option) => (
                    <Pill key={option} active={value === option} onClick={() => onChange(option)}>
                      {option}
                    </Pill>
                  ))}
                </div>
              ) : null}
              {question.kind === "text" || question.kind === "number" || question.kind === "date" ? (
                <input
                  id={`f-${question.id}`}
                  type={question.kind === "text" ? (question.email ? "email" : "text") : question.kind}
                  value={value}
                  onChange={(event) => onChange(event.target.value)}
                  className="mt-3 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 outline-none focus:border-teal-700"
                />
              ) : null}
              {question.kind === "textarea" ? (
                <textarea
                  id={`f-${question.id}`}
                  rows={4}
                  value={value}
                  onChange={(event) => onChange(event.target.value)}
                  className="mt-3 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 outline-none focus:border-teal-700"
                />
              ) : null}
            </>
          )}
          {error ? <p className="mt-2 text-sm text-red-700">{error}</p> : null}
        </div>
      </div>
    </div>
  );
}
