"use client";

import { useState } from "react";
import { useLang } from "@/components/LangProvider";
import type { Key, Lang } from "@/lib/i18n";
import type { FormFields } from "@/lib/form";
import { toFacts } from "@/lib/facts";

export type ApplyState = { name: string; branch: string; notes: string; statement: string };

type Props = { form: FormFields; applyDate: string; state: ApplyState; setState: (s: ApplyState) => void };

export function ApplyStep({ form, applyDate, state, setState }: Props) {
  const { lang, t } = useLang();
  const facts = toFacts(form);
  const [drafting, setDrafting] = useState(false);
  const [making, setMaking] = useState<Lang | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState<Key | null>(null);
  const [done, setDone] = useState(false);

  const set = (k: keyof ApplyState) => (v: string) => setState({ ...state, [k]: v });

  const draft = async () => {
    setDrafting(true);
    setError(null);
    try {
      const r = await fetch("/api/statement", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ lang, notes: state.notes, fields: form }),
      });
      const d = (await r.json()) as { statement?: string };
      if (d.statement) setState({ ...state, statement: d.statement });
    } catch {
      setState({ ...state, statement: state.notes }); // offline: use their own words as they are
    } finally {
      setDrafting(false);
    }
  };

  const download = async (pdfLang: Lang) => {
    if (!facts) return;
    setMaking(pdfLang);
    setError(null);
    setDone(false);
    try {
      const { makePdfBlob } = await import("@/lib/pdf/build");
      const blob = await makePdfBlob({
        facts,
        name: state.name,
        branch: state.branch,
        statement: state.statement,
        applyDate,
        lang: pdfLang,
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = pdfLang === "hi" ? "Raahat-application-hindi.pdf" : "Raahat-application-english.pdf";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
      setDone(true);
    } catch {
      setError("apply_err");
    } finally {
      setMaking(null);
    }
  };

  const input = "mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-navy";

  return (
    <>
      <h2 className="font-display text-xl font-semibold text-navy">{t("apply_title")}</h2>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="a-name" className="block text-sm font-medium text-mute">{t("apply_name")}</label>
          <input id="a-name" className={input} value={state.name} maxLength={80} autoComplete="name"
            placeholder={t("apply_name_ph")} onChange={(e) => set("name")(e.target.value)} />
        </div>
        <div>
          <label htmlFor="a-branch" className="block text-sm font-medium text-mute">{t("apply_branch")}</label>
          <input id="a-branch" className={input} value={state.branch} maxLength={80}
            placeholder={t("apply_branch_ph")} onChange={(e) => set("branch")(e.target.value)} />
        </div>
      </div>

      <label htmlFor="a-notes" className="mt-4 block text-sm font-medium text-mute">{t("apply_notes")}</label>
      <textarea id="a-notes" rows={3} maxLength={1200} className={input} value={state.notes}
        placeholder={t("apply_notes_ph")} onChange={(e) => set("notes")(e.target.value)} />
      <button type="button" onClick={draft} disabled={drafting || state.notes.trim().length < 10}
        className="mt-2 rounded-lg border border-navy px-4 py-2 text-sm font-semibold text-navy hover:bg-bg disabled:opacity-40">
        {drafting ? t("apply_drafting") : t("apply_draft")}
      </button>

      <label htmlFor="a-statement" className="mt-4 block text-sm font-medium text-mute">{t("apply_statement")}</label>
      <textarea id="a-statement" rows={4} maxLength={1200} className={input} value={state.statement}
        onChange={(e) => set("statement")(e.target.value)} />
      <p className="text-sm text-mute">{t("apply_statement_hint")}</p>

      <label className="mt-5 flex cursor-pointer gap-3 rounded-lg border border-line bg-white p-3">
        <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)}
          className="mt-1 h-5 w-5 shrink-0 accent-teal" />
        <span className="text-ink">{t("apply_confirm")}</span>
      </label>

      <div className="mt-4 flex flex-wrap gap-3">
        {(["en", "hi"] as const).map((l) => (
          <button key={l} type="button" onClick={() => download(l)}
            disabled={!confirmed || !facts || making !== null}
            className="rounded-lg bg-teal px-5 py-2 font-semibold text-white hover:bg-navy disabled:opacity-40">
            {making === l ? t("apply_making") : t(l === "en" ? "apply_dl_en" : "apply_dl_hi")}
          </button>
        ))}
      </div>
      {error && <p role="alert" className="mt-3 rounded-lg bg-amber-t px-3 py-2 text-sm text-amber-ink">{t(error)}</p>}
      {done && <p role="status" className="mt-3 text-sm text-teal">{t("apply_done")}</p>}

      <div className="mt-6 rounded-lg bg-bg p-4">
        <h3 className="font-display font-semibold text-navy">{t("next_title")}</h3>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-mute">
          <li>{t("next_1")}</li>
          <li>{t("next_2")}</li>
          <li>{t("next_3")}</li>
        </ol>
      </div>
    </>
  );
}
