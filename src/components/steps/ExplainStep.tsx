"use client";

import { useEffect, useState } from "react";
import { useLang } from "@/components/LangProvider";
import type { FormFields } from "@/lib/form";
import { toFacts } from "@/lib/facts";
import { templateExplanation, type Explanation } from "@/lib/content";

type Result = { key: string; data: Explanation; source: "ai" | "template" };

export function ExplainStep({ form }: { form: FormFields }) {
  const { lang, t } = useLang();
  const facts = toFacts(form);
  const key = JSON.stringify([form, lang]);
  const [res, setRes] = useState<Result | null>(null);

  useEffect(() => {
    if (!facts) return;
    const ctrl = new AbortController();
    fetch("/api/explain", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ lang, fields: form }),
      signal: ctrl.signal,
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("bad status"))))
      .then((d: Explanation & { source: "ai" | "template" }) =>
        setRes({ key, data: { headline: d.headline, points: d.points }, source: d.source }),
      )
      .catch((e: unknown) => {
        if (e instanceof DOMException && e.name === "AbortError") return;
        // Offline or server down: the fixed wording works without any network call.
        setRes({ key, data: templateExplanation(facts, lang), source: "template" });
      });
    return () => ctrl.abort();
    // key already encodes form + lang
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const ready = res && res.key === key ? res : null;

  return (
    <>
      <h2 className="font-display text-xl font-semibold text-navy">{t("understand_title")}</h2>
      {!ready ? (
        <div role="status" aria-live="polite" className="mt-4 space-y-3">
          <p className="text-mute">{t("explain_loading")}</p>
          <div className="h-4 w-11/12 animate-pulse rounded bg-bg2" />
          <div className="h-4 w-10/12 animate-pulse rounded bg-bg2" />
          <div className="h-4 w-9/12 animate-pulse rounded bg-bg2" />
        </div>
      ) : (
        <>
          <p className="mt-3 font-medium text-navy">{ready.data.headline}</p>
          <ul className="mt-3 space-y-3">
            {ready.data.points.map((p, i) => (
              <li key={i} className="flex gap-3 rounded-lg bg-white p-3 text-ink shadow-sm">
                <span aria-hidden className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-teal-t text-sm font-bold text-teal">
                  {i + 1}
                </span>
                <span>{p}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-mute">{ready.source === "ai" ? t("explain_ai") : t("explain_tpl")}</p>
        </>
      )}

      <div className="mt-6 rounded-lg border border-line bg-bg p-4">
        <h3 className="font-display font-semibold text-navy">{t("court_title")}</h3>
        <p className="mt-1 text-sm text-mute">{t("court_body")}</p>
        <a
          href="https://www.livelaw.in/high-court/allahabad-high-court/cyber-fraud-allahabad-hc-bank-lien-disputed-amount-mha-sop-545790"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-block text-sm font-medium text-teal underline"
        >
          {t("court_link")}
        </a>
      </div>
    </>
  );
}
