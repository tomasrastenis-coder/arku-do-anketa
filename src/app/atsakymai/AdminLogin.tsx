"use client";

import { useState } from "react";

export function AdminLogin() {
  const [key, setKey] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error || "Nepavyko prisijungti.");
        return;
      }
      window.location.reload();
    } catch {
      setError("Nepavyko prisijungti. Bandykite dar kartą.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md items-center px-4 py-16">
      <form onSubmit={onSubmit} className="w-full rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-700">Drautoda</p>
        <h1 className="mt-2 font-[family-name:var(--font-serif)] text-2xl text-[#0f2744]">Vadovaujančių asmenų anketa</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Pateiktoms anketoms peržiūrėti įveskite administratoriaus raktą.
        </p>
        <label className="mt-6 block text-sm font-semibold text-[#0f2744]" htmlFor="admin-key">
          Administratoriaus raktas
        </label>
        <input
          id="admin-key"
          type="password"
          autoComplete="current-password"
          value={key}
          onChange={(event) => setKey(event.target.value)}
          className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2 outline-none focus:border-teal-700"
        />
        {error ? <p className="mt-3 text-sm text-red-700">{error}</p> : null}
        <button
          type="submit"
          disabled={busy || !key.trim()}
          className="mt-6 w-full rounded-full bg-[#0f2744] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
        >
          {busy ? "Jungiamasi…" : "Prisijungti"}
        </button>
      </form>
    </main>
  );
}
