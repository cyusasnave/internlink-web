"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";

/** "system" follows the device setting; "light" and "dark" are explicit choices. */
export type ThemePref = "light" | "dark" | "system";
import { THEME_KEY } from "./theme-boot";
export { THEME_KEY };

const listeners = new Set<() => void>();
const media = () => (typeof window === "undefined" ? null : window.matchMedia("(prefers-color-scheme: dark)"));

function readPref(): ThemePref {
  try {
    const v = window.localStorage.getItem(THEME_KEY);
    return v === "light" || v === "dark" ? v : "system";
  } catch {
    return "system";
  }
}

function resolved(pref: ThemePref): "light" | "dark" {
  return pref === "system" ? (media()?.matches ? "dark" : "light") : pref;
}

function apply(pref: ThemePref) {
  const mode = resolved(pref);
  const root = document.documentElement;
  root.dataset.theme = mode;
  root.style.colorScheme = mode;
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  const m = media();
  const onChange = () => {
    if (readPref() === "system") apply("system");
    fn();
  };
  m?.addEventListener("change", onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(fn);
    m?.removeEventListener("change", onChange);
    window.removeEventListener("storage", onChange);
  };
}

const snapshot = () => `${readPref()}:${resolved(readPref())}`;

/** Current preference, what it resolves to, and a setter. Re-renders when the device setting changes. */
export function useTheme() {
  const snap = useSyncExternalStore(subscribe, snapshot, () => "system:light");
  const [pref, mode] = snap.split(":") as [ThemePref, "light" | "dark"];
  const setPref = useCallback((p: ThemePref) => {
    try {
      if (p === "system") window.localStorage.removeItem(THEME_KEY);
      else window.localStorage.setItem(THEME_KEY, p);
    } catch {
      // Private mode: still applies for this visit.
    }
    apply(p);
    listeners.forEach((l) => l());
  }, []);
  useEffect(() => apply(pref), [pref]);
  return { pref, mode, setPref };
}
