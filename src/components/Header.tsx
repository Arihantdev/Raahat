"use client";

import Link from "next/link";
import { useLang } from "./LangProvider";

export function Header() {
  const { lang, setLang, t } = useLang();
  return (
    <header className="sticky top-0 z-10 border-b border-line bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-display text-xl font-bold text-navy">
          <span aria-hidden className="grid h-8 w-8 place-items-center rounded-lg bg-teal text-white">
            R
          </span>
          {t("brand")}
        </Link>
        <div className="flex items-center gap-3">
          <Link href="/#how" className="hidden text-sm text-mute hover:text-navy sm:block">
            {t("nav_how")}
          </Link>
          <div role="group" aria-label="Language" className="flex overflow-hidden rounded-lg border border-line text-sm">
            {(["en", "hi"] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLang(l)}
                aria-pressed={lang === l}
                className={`px-3 py-1.5 font-medium ${
                  lang === l ? "bg-navy text-white" : "bg-white text-mute hover:bg-bg2"
                }`}
              >
                {l === "en" ? "EN" : "हिं"}
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}
