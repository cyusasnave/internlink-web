"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { fr } from "./fr";

export type Locale = "en" | "fr";
const LOCALE_KEY = "internlink.locale";

type Vars = Record<string, string | number>;

interface I18n {
  locale: Locale;
  setLocale: (l: Locale) => void;
  /** English text is the key; French comes from the dictionary, falling back to English. */
  t: (text: string, vars?: Vars) => string;
}

const I18nContext = createContext<I18n | null>(null);

function interpolate(text: string, vars?: Vars) {
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}

export function translate(locale: Locale, text: string, vars?: Vars) {
  const base = locale === "fr" ? (fr[text] ?? text) : text;
  return interpolate(base, vars);
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");

  useEffect(() => {
    let initial: Locale = "en";
    try {
      const saved = window.localStorage.getItem(LOCALE_KEY);
      if (saved === "en" || saved === "fr") initial = saved;
      else if (navigator.language?.toLowerCase().startsWith("fr")) initial = "fr";
    } catch {
      // ignore
    }
    setLocaleState(initial);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = useCallback((l: Locale) => {
    setLocaleState(l);
    try {
      window.localStorage.setItem(LOCALE_KEY, l);
    } catch {
      // ignore
    }
  }, []);

  const t = useCallback((text: string, vars?: Vars) => translate(locale, text, vars), [locale]);
  const value = useMemo(() => ({ locale, setLocale, t }), [locale, setLocale, t]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  return ctx;
}
