"use client";

import { useLang } from "@/components/LangProvider";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  const { t } = useLang();
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="font-display text-2xl font-bold text-navy">{t("err_title")}</h1>
      <p className="mt-3 text-mute">{t("err_body")}</p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 rounded-lg bg-teal px-6 py-3 font-semibold text-white hover:bg-navy"
      >
        {t("err_reload")}
      </button>
    </div>
  );
}
