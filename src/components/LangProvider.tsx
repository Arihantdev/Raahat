"use client";

import { createContext, useCallback, useContext, useEffect, useSyncExternalStore } from "react";
import { dict, type Key, type Lang } from "@/lib/i18n";

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: (k: Key) => string };

const LangContext = createContext<Ctx | null>(null);
const STORE = "raahat-lang";

// Tiny external store so the saved language is read after hydration without an effect.
const listeners = new Set<() => void>();
let memoryLang: Lang | null = null;

function readLang(): Lang {
  if (memoryLang) return memoryLang;
  try {
    const saved = localStorage.getItem(STORE);
    if (saved === "hi" || saved === "en") return saved;
  } catch {
    /* storage can be unavailable */
  }
  return "en";
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function LangProvider({ children }: { children: React.ReactNode }) {
  const lang = useSyncExternalStore(subscribe, readLang, () => "en" as Lang);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    memoryLang = l;
    try {
      localStorage.setItem(STORE, l);
    } catch {
      /* ignore; the toggle still works for this visit */
    }
    listeners.forEach((cb) => cb());
  }, []);

  const t = useCallback((k: Key) => dict[lang][k], [lang]);

  return <LangContext.Provider value={{ lang, setLang, t }}>{children}</LangContext.Provider>;
}

export function useLang() {
  const c = useContext(LangContext);
  if (!c) throw new Error("useLang must be used inside LangProvider");
  return c;
}
