"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { useLang } from "@/components/LangProvider";
import type { Key } from "@/lib/i18n";
import { SAMPLE_CASE, type CaseFields } from "@/lib/sample-case";

const STEPS: Key[] = ["step_upload", "step_confirm", "step_understand", "step_prepare", "step_apply"];

const inr = (n: number) => "₹" + n.toLocaleString("en-IN");

export function Wizard() {
  const { t } = useLang();
  const params = useSearchParams();
  const startWithSample = params.get("sample") === "1";
  const [step, setStep] = useState(startWithSample ? 1 : 0);
  const [fields, setFields] = useState<CaseFields | null>(startWithSample ? SAMPLE_CASE : null);
  const [isSample, setIsSample] = useState(startWithSample);

  const loadSample = () => {
    setFields(SAMPLE_CASE);
    setIsSample(true);
    setStep(1);
  };

  const rows: [Key, string][] = fields
    ? [
        ["f_bank", fields.bank],
        ["f_account", fields.account],
        ["f_balance", inr(fields.balance)],
        ["f_disputed", inr(fields.disputed)],
        ["f_date", fields.freezeDate],
        ["f_type", t("type_goods")],
      ]
    : [];

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="font-display text-2xl font-bold text-navy">{t("wizard_title")}</h1>

      <ol className="mt-5 flex gap-1 overflow-x-auto" aria-label="Progress">
        {STEPS.map((k, i) => (
          <li
            key={k}
            aria-current={i === step ? "step" : undefined}
            className={`flex-1 whitespace-nowrap rounded-lg px-3 py-2 text-center text-sm font-medium ${
              i === step
                ? "bg-navy text-white"
                : i < step
                  ? "bg-teal-t text-teal"
                  : "bg-bg2 text-mute"
            }`}
          >
            {i + 1}. {t(k)}
          </li>
        ))}
      </ol>

      {isSample && (
        <p className="mt-4 rounded-lg bg-amber-t px-4 py-2 text-sm text-amber-ink">{t("sample_loaded")}</p>
      )}

      <section className="mt-5 rounded-xl border border-line bg-card p-6 shadow-sm">
        {step === 0 && (
          <>
            <h2 className="font-display text-xl font-semibold text-navy">{t("upload_title")}</h2>
            <p className="mt-1 text-mute">{t("upload_hint")}</p>
            <div className="mt-4 rounded-lg border-2 border-dashed border-line bg-bg p-8 text-center text-mute">
              {t("upload_soon")}
            </div>
            <button
              type="button"
              onClick={loadSample}
              className="mt-4 rounded-lg border border-navy px-4 py-2 font-semibold text-navy hover:bg-bg"
            >
              {t("sample_load")}
            </button>
          </>
        )}

        {step === 1 && (
          <>
            <h2 className="font-display text-xl font-semibold text-navy">{t("confirm_title")}</h2>
            <p className="mt-1 text-mute">{t("confirm_hint")}</p>
            {fields ? (
              <dl className="mt-4 divide-y divide-line rounded-lg border border-line bg-white">
                {rows.map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 px-4 py-3">
                    <dt className="text-mute">{t(k)}</dt>
                    <dd className="font-medium text-navy">{v}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="mt-4 text-mute">{t("upload_soon")}</p>
            )}
          </>
        )}

        {step === 2 && (
          <>
            <h2 className="font-display text-xl font-semibold text-navy">{t("understand_title")}</h2>
            <p className="mt-3 text-mute">{t("understand_soon")}</p>
          </>
        )}
        {step === 3 && (
          <>
            <h2 className="font-display text-xl font-semibold text-navy">{t("prepare_title")}</h2>
            <p className="mt-3 text-mute">{t("prepare_soon")}</p>
          </>
        )}
        {step === 4 && (
          <>
            <h2 className="font-display text-xl font-semibold text-navy">{t("apply_title")}</h2>
            <p className="mt-3 text-mute">{t("apply_soon")}</p>
          </>
        )}
      </section>

      <div className="mt-5 flex justify-between">
        <button
          type="button"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0}
          className="rounded-lg border border-line bg-white px-5 py-2 font-medium text-navy disabled:opacity-40"
        >
          {t("back")}
        </button>
        <button
          type="button"
          onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
          disabled={step === STEPS.length - 1}
          className="rounded-lg bg-teal px-5 py-2 font-semibold text-white hover:bg-navy disabled:opacity-40"
        >
          {t("next")}
        </button>
      </div>

      <p className="mt-8 text-center text-sm text-mute">{t("disclaimer")}</p>
    </div>
  );
}
