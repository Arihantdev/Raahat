"use client";

import Link from "next/link";
import { useLang } from "@/components/LangProvider";

export default function NotFound() {
  const { t } = useLang();
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="font-display text-2xl font-bold text-navy">{t("nf_title")}</h1>
      <Link href="/" className="mt-6 inline-block rounded-lg bg-teal px-6 py-3 font-semibold text-white hover:bg-navy">
        {t("nf_home")}
      </Link>
    </div>
  );
}
