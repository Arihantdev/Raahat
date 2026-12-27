"use client";

import { useMemo } from "react";
import { useLang } from "@/components/LangProvider";
import type { FormFields } from "@/lib/form";
import { fmtDate } from "@/lib/facts";
import { buildTimeline, isIsoDate, todayIST, urgency } from "@/lib/rules";
import { CHECKLIST_GOODS, LAWYER_TRIGGERS, TIMELINE_TEXT, WHO_LABEL } from "@/lib/content";

type Props = {
  form: FormFields;
  applyDate: string;
  setApplyDate: (d: string) => void;
  checked: Record<string, boolean>;
  setChecked: (c: Record<string, boolean>) => void;
};

export function PrepareStep({ form, applyDate, setApplyDate, checked, setChecked }: Props) {
  const { lang, t } = useLang();
  const valid = isIsoDate(applyDate);
  const today = todayIST();
  const timeline = useMemo(() => (valid ? buildTimeline(applyDate, form.freezeDate) : []), [valid, applyDate, form.freezeDate]);
  const done = CHECKLIST_GOODS.filter((c) => checked[c.id]).length;

  return (
    <>
      <h2 className="font-display text-xl font-semibold text-navy">{t("prepare_title")}</h2>

      <label htmlFor="apply-date" className="mt-4 block text-sm font-medium text-mute">
        {t("prep_date_label")}
      </label>
      <input
        id="apply-date"
        type="date"
        value={applyDate}
        onChange={(e) => setApplyDate(e.target.value)}
        className="mt-1 rounded-lg border border-line bg-white px-3 py-2 text-navy"
      />

      <h3 className="mt-6 font-display text-lg font-semibold text-navy">{t("prep_deadlines")}</h3>
      <p className="text-sm text-mute">{t("prep_deadlines_hint")}</p>
      <ol className="mt-3 divide-y divide-line rounded-lg border border-line bg-white">
        {timeline.map((s) => {
          const u = s.due ? urgency(s.due, today) : null;
          return (
            <li key={s.id} className="p-3">
              <div className="flex flex-wrap items-baseline gap-x-2">
                <span className="font-display font-semibold text-navy">
                  {s.due ? fmtDate(s.due, lang) : t("after_request")}
                </span>
                {u === "past" && <span className="rounded bg-amber-t px-2 text-xs font-semibold text-amber-ink">{t("tag_past")}</span>}
                {u === "soon" && <span className="rounded bg-amber-t px-2 text-xs font-semibold text-amber-ink">{t("tag_soon")}</span>}
                <span className="text-xs text-mute">({WHO_LABEL[s.who][lang]})</span>
              </div>
              <p className="text-ink">{TIMELINE_TEXT[s.id].title[lang]}</p>
              <p className="text-sm text-mute">{TIMELINE_TEXT[s.id].note[lang]}</p>
            </li>
          );
        })}
      </ol>

      <h3 className="mt-6 font-display text-lg font-semibold text-navy">{t("prep_checklist")}</h3>
      <p className="text-sm text-mute">
        {t("prep_checklist_hint")} {done}/{CHECKLIST_GOODS.length} {t("collected")}
      </p>
      <ul className="mt-3 space-y-2">
        {CHECKLIST_GOODS.map((c) => (
          <li key={c.id}>
            <label className="flex cursor-pointer gap-3 rounded-lg border border-line bg-white p-3 has-[:checked]:border-teal has-[:checked]:bg-teal-t">
              <input
                type="checkbox"
                checked={!!checked[c.id]}
                onChange={(e) => setChecked({ ...checked, [c.id]: e.target.checked })}
                className="mt-1 h-5 w-5 shrink-0 accent-teal"
              />
              <span>
                <span className="text-ink">{c.title[lang]}</span>
                {c.essential && (
                  <span className="ml-2 inline-block whitespace-nowrap rounded bg-amber-t px-2 text-xs font-semibold text-amber-ink">{t("essential")}</span>
                )}
                <span className="block text-sm text-mute">{c.why[lang]}</span>
              </span>
            </label>
          </li>
        ))}
      </ul>

      <div className="mt-6 rounded-lg border border-amber/40 bg-amber-t p-4">
        <h3 className="font-display font-semibold text-amber-ink">{t("lawyer_title")}</h3>
        <ul className="mt-2 space-y-1 text-sm text-amber-ink">
          {LAWYER_TRIGGERS.map((l, i) => (
            <li key={i} className="flex gap-2">
              <span aria-hidden>•</span>
              <span>{l[lang]}</span>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
