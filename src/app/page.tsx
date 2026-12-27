"use client";

import Link from "next/link";
import { useLang } from "@/components/LangProvider";
import type { Key } from "@/lib/i18n";

const steps: [Key, Key][] = [
  ["how_1_t", "how_1_d"],
  ["how_2_t", "how_2_d"],
  ["how_3_t", "how_3_d"],
  ["how_4_t", "how_4_d"],
  ["how_5_t", "how_5_d"],
];
const trust: Key[] = ["trust_1", "trust_2", "trust_3", "trust_4"];

export default function Home() {
  const { t } = useLang();
  return (
    <>
      <section className="border-b border-line bg-bg2">
        <div className="mx-auto max-w-5xl px-4 py-14 sm:py-20">
          <div className="mb-5 flex flex-wrap gap-2 text-xs font-semibold">
            {(["free_badge", "private_badge", "lang_badge"] as Key[]).map((k) => (
              <span key={k} className="rounded-full bg-teal-t px-3 py-1 text-teal">
                {t(k)}
              </span>
            ))}
          </div>
          <h1 className="max-w-3xl font-display text-3xl font-bold leading-tight text-navy sm:text-5xl">
            {t("hero_title")}
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-mute">{t("hero_sub")}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/case"
              className="rounded-lg bg-teal px-6 py-3 font-semibold text-white shadow-sm hover:bg-navy"
            >
              {t("cta_start")}
            </Link>
            <Link
              href="/case?sample=1"
              className="rounded-lg border border-navy bg-white px-6 py-3 font-semibold text-navy hover:bg-bg"
            >
              {t("cta_sample")}
            </Link>
          </div>
        </div>
      </section>

      <section id="how" className="mx-auto max-w-5xl px-4 py-14">
        <h2 className="font-display text-2xl font-bold text-navy">{t("how_title")}</h2>
        <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {steps.map(([title, desc], i) => (
            <li key={title} className="rounded-xl border border-line bg-card p-4 shadow-sm">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-navy text-sm font-bold text-white">
                {i + 1}
              </span>
              <h3 className="mt-3 font-display font-semibold text-navy">{t(title)}</h3>
              <p className="mt-1 text-sm text-mute">{t(desc)}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-16">
        <div className="rounded-xl border border-amber/40 bg-amber-t p-6">
          <h2 className="font-display text-xl font-bold text-amber-ink">{t("trust_title")}</h2>
          <ul className="mt-3 space-y-2 text-amber-ink">
            {trust.map((k) => (
              <li key={k} className="flex gap-2">
                <span aria-hidden>•</span>
                <span>{t(k)}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <footer className="border-t border-line bg-white py-6 text-center text-sm text-mute">
        <p>{t("disclaimer")}</p>
        <p className="mt-1">{t("footer")}</p>
      </footer>
    </>
  );
}
