"use client";

import { useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useLang } from "@/components/LangProvider";
import type { Key } from "@/lib/i18n";
import type { Extracted } from "@/lib/extract/schema";
import { ExplainStep } from "@/components/steps/ExplainStep";
import { PrepareStep } from "@/components/steps/PrepareStep";
import { ApplyStep, type ApplyState } from "@/components/steps/ApplyStep";
import { todayIST } from "@/lib/rules";
import { prepareFile, PrepareError, type PreparedFile } from "@/lib/client/prepare";
import { EMPTY_FORM, fromExtracted, fromSample, problems, type FieldKey, type FormFields } from "@/lib/form";

const STEPS: Key[] = ["step_upload", "step_confirm", "step_understand", "step_prepare", "step_apply"];
const MAX_FILES = 4;

const BLANK_APPLY: ApplyState = { name: "", branch: "", notes: "", statement: "" };
// Made-up demo person and story, so a sample run is one click.
const SAMPLE_APPLY: ApplyState = {
  name: "Sample Customer",
  branch: "Sample Branch",
  notes: "I sold my old phone through an online advertisement. The buyer paid by UPI and I sent the phone by courier.",
  statement: "",
};

const API_ERRORS: Record<string, Key> = {
  rate_limited: "err_rate",
  bad_type: "err_type",
  too_large: "err_large",
  not_configured: "err_config",
};

export function Wizard() {
  const { t } = useLang();
  const params = useSearchParams();
  const startWithSample = params.get("sample") === "1";

  const [step, setStep] = useState(startWithSample ? 1 : 0);
  const [form, setForm] = useState<FormFields>(startWithSample ? fromSample() : EMPTY_FORM);
  const [isSample, setIsSample] = useState(startWithSample);
  const [readDone, setReadDone] = useState(false);
  const [files, setFiles] = useState<PreparedFile[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Key | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [applyDate, setApplyDate] = useState(() => todayIST());
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [apply, setApply] = useState<ApplyState>(startWithSample ? SAMPLE_APPLY : BLANK_APPLY);

  const bad = problems(form);

  const loadSample = () => {
    setForm(fromSample());
    setApply(SAMPLE_APPLY);
    setIsSample(true);
    setReadDone(false);
    setError(null);
    setStep(1);
  };

  const onPick = async (list: FileList | null) => {
    if (!list || list.length === 0) return;
    setError(null);
    const room = MAX_FILES - files.length;
    const picked = Array.from(list).slice(0, Math.max(0, room));
    try {
      const prepared = await Promise.all(picked.map(prepareFile));
      setFiles((f) => [...f, ...prepared]);
    } catch (e) {
      const code = e instanceof PrepareError ? e.code : "decode";
      setError(code === "type" ? "err_type" : code === "large" ? "err_large" : "err_decode");
    }
    if (inputRef.current) inputRef.current.value = "";
  };

  const readDocs = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/extract", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ files: files.map(({ mime, data }) => ({ mime, data })) }),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        setError(API_ERRORS[body.error ?? ""] ?? "err_read");
        return;
      }
      const data = (await res.json()) as Extracted;
      const next = fromExtracted(data);
      const nothing = Object.values(next).every((v) => v === "");
      if (data.unreadable || nothing) {
        setError("err_none");
        return;
      }
      setForm(next);
      setIsSample(false);
      setReadDone(true);
      setStep(1);
    } catch {
      setError("err_network");
    } finally {
      setBusy(false);
    }
  };

  const manual = () => {
    setForm(EMPTY_FORM);
    setIsSample(false);
    setReadDone(false);
    setError(null);
    setStep(1);
  };

  const set = (k: FieldKey) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  const field = (k: FieldKey, label: Key, props: React.InputHTMLAttributes<HTMLInputElement>, hint?: Key) => {
    const empty = form[k].trim() === "";
    const invalid = bad.includes(k) && (readDone || !empty);
    return (
      <div key={k}>
        <label htmlFor={`f-${k}`} className="block text-sm font-medium text-mute">
          {t(label)}
          {hint && <span className="font-normal"> ({t(hint)})</span>}
        </label>
        <input
          id={`f-${k}`}
          value={form[k]}
          onChange={(e) => set(k)(e.target.value)}
          aria-invalid={invalid}
          className={`mt-1 w-full rounded-lg border bg-white px-3 py-2 text-navy ${
            invalid ? "border-amber" : "border-line"
          }`}
          {...props}
        />
        {readDone && empty && <p className="mt-1 text-sm text-amber-ink">{t("needs_fill")}</p>}
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="font-display text-2xl font-bold text-navy">{t("wizard_title")}</h1>

      <ol className="mt-5 flex gap-1 overflow-x-auto" aria-label="Progress">
        {STEPS.map((k, i) => (
          <li
            key={k}
            aria-current={i === step ? "step" : undefined}
            className={`flex-1 whitespace-nowrap rounded-lg px-3 py-2 text-center text-sm font-medium ${
              i === step ? "bg-navy text-white" : i < step ? "bg-teal-t text-teal" : "bg-bg2 text-mute"
            }`}
          >
            {i + 1}. {t(k)}
          </li>
        ))}
      </ol>

      {isSample && (
        <p className="mt-4 rounded-lg bg-amber-t px-4 py-2 text-sm text-amber-ink">{t("sample_loaded")}</p>
      )}
      {readDone && (
        <p className="mt-4 rounded-lg bg-teal-t px-4 py-2 text-sm text-teal">{t("read_done")}</p>
      )}

      <section className="mt-5 rounded-xl border border-line bg-card p-6 shadow-sm">
        {step === 0 && (
          <>
            <h2 className="font-display text-xl font-semibold text-navy">{t("upload_title")}</h2>
            <p className="mt-1 text-mute">{t("upload_hint")}</p>

            <input
              ref={inputRef}
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,application/pdf"
              onChange={(e) => onPick(e.target.files)}
              className="sr-only"
              id="file-input"
            />
            <label
              htmlFor="file-input"
              className="mt-4 block cursor-pointer rounded-lg border-2 border-dashed border-line bg-bg p-8 text-center font-medium text-navy hover:bg-bg2 focus-within:outline"
            >
              {t("choose_files")} ({files.length}/{MAX_FILES})
            </label>

            {files.length > 0 && (
              <ul className="mt-3 space-y-2">
                {files.map((f, i) => (
                  <li key={i} className="flex items-center justify-between rounded-lg bg-white px-3 py-2 text-sm">
                    <span className="truncate text-navy">{f.name}</span>
                    <button
                      type="button"
                      aria-label={`Remove ${f.name}`}
                      onClick={() => setFiles((all) => all.filter((_, j) => j !== i))}
                      className="ml-3 text-mute hover:text-navy"
                    >
                      ✕
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {error && (
              <p role="alert" className="mt-3 rounded-lg bg-amber-t px-3 py-2 text-sm text-amber-ink">
                {t(error)}
              </p>
            )}
            {busy && <p className="mt-3 text-sm text-mute">{t("reading")}</p>}

            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={readDocs}
                disabled={files.length === 0 || busy}
                className="rounded-lg bg-teal px-5 py-2 font-semibold text-white hover:bg-navy disabled:opacity-40"
              >
                {t("read_docs")}
              </button>
              <button
                type="button"
                onClick={manual}
                disabled={busy}
                className="rounded-lg border border-navy px-4 py-2 font-semibold text-navy hover:bg-bg disabled:opacity-40"
              >
                {t("enter_manual")}
              </button>
              <button
                type="button"
                onClick={loadSample}
                disabled={busy}
                className="rounded-lg border border-line px-4 py-2 font-medium text-mute hover:bg-bg disabled:opacity-40"
              >
                {t("sample_load")}
              </button>
            </div>
            <p className="mt-4 text-sm text-mute">{t("privacy_note")}</p>
            <div className="mt-4 rounded-lg bg-bg p-3 text-sm text-mute">
              <p>{t("samples_title")}</p>
              <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
                {(
                  [
                    ["/samples/sample-bank-sms.jpg", "sample_f1"],
                    ["/samples/sample-complaint.png", "sample_f2"],
                    ["/samples/sample-bank-sms-hindi.jpg", "sample_f3"],
                  ] as [string, Key][]
                ).map(([href, label]) => (
                  <li key={href}>
                    <a href={href} download className="font-medium text-teal underline">
                      {t(label)}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <h2 className="font-display text-xl font-semibold text-navy">{t("confirm_title")}</h2>
            <p className="mt-1 text-mute">{t("confirm_hint")}</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {field("bank", "f_bank", { type: "text", maxLength: 80, placeholder: t("f_bank_ph"), autoComplete: "off" })}
              {field("last4", "f_last4", { type: "text", inputMode: "numeric", maxLength: 4, placeholder: "1234", autoComplete: "off" })}
              {field("balance", "f_balance", { type: "number", inputMode: "decimal", min: 0 }, "f_amount_unit")}
              {field("disputed", "f_disputed", { type: "number", inputMode: "decimal", min: 0 }, "f_amount_unit")}
              {field("freezeDate", "f_date", { type: "date" })}
              <div>
                <span className="block text-sm font-medium text-mute">{t("f_type")}</span>
                <p className="mt-1 rounded-lg bg-bg2 px-3 py-2 font-medium text-navy">{t("type_goods")}</p>
              </div>
            </div>
            {bad.length > 0 && <p className="mt-4 text-sm text-mute">{t("fix_required")}</p>}
          </>
        )}

        {step === 2 && <ExplainStep form={form} />}
        {step === 3 && (
          <PrepareStep form={form} applyDate={applyDate} setApplyDate={setApplyDate} checked={checked} setChecked={setChecked} />
        )}
        {step === 4 && <ApplyStep form={form} applyDate={applyDate} state={apply} setState={setApply} />}
      </section>

      <div className="mt-5 flex justify-between">
        <button
          type="button"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0 || busy}
          className="rounded-lg border border-line bg-white px-5 py-2 font-medium text-navy disabled:opacity-40"
        >
          {t("back")}
        </button>
        {step > 0 && step < STEPS.length - 1 && (
          <button
            type="button"
            onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
            disabled={step === 1 && bad.length > 0}
            className="rounded-lg bg-teal px-5 py-2 font-semibold text-white hover:bg-navy disabled:opacity-40"
          >
            {t("next")}
          </button>
        )}
      </div>

      <p className="mt-8 text-center text-sm text-mute">{t("disclaimer")}</p>
    </div>
  );
}
