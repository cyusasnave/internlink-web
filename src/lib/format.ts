import type { Locale } from "./i18n";

const tag = (l: Locale) => (l === "fr" ? "fr-RW" : "en-GB");

export function fmtDate(value: string | null | undefined, locale: Locale, withYear = false) {
  if (!value) return "";
  const d = value.length === 10 ? new Date(value + "T00:00:00") : new Date(value);
  return d.toLocaleDateString(tag(locale), { day: "numeric", month: "short", ...(withYear ? { year: "numeric" } : {}) });
}

export function fmtDateTime(value: string | null | undefined, locale: Locale) {
  if (!value) return "";
  return new Date(value).toLocaleString(tag(locale), {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function fmtTime(value: string, locale: Locale) {
  return new Date(value).toLocaleTimeString(tag(locale), { hour: "2-digit", minute: "2-digit" });
}

export function fmtRwf(n: number | null | undefined, locale: Locale) {
  if (n == null) return "";
  return new Intl.NumberFormat(tag(locale)).format(n) + " RWF";
}

export function fmtNumber(n: number, locale: Locale) {
  return new Intl.NumberFormat(tag(locale)).format(n);
}

/** "2 hours ago", "Yesterday", "Mon", or a date. */
export function fmtRelative(value: string, locale: Locale) {
  const d = new Date(value);
  const diff = (Date.now() - d.getTime()) / 1000;
  const rtf = new Intl.RelativeTimeFormat(tag(locale), { numeric: "auto" });
  if (diff < 60) return rtf.format(0, "second");
  if (diff < 3600) return rtf.format(-Math.floor(diff / 60), "minute");
  if (diff < 86400) return rtf.format(-Math.floor(diff / 3600), "hour");
  if (diff < 172800) return rtf.format(-1, "day");
  if (diff < 604800) return d.toLocaleDateString(tag(locale), { weekday: "short" });
  return fmtDate(value, locale);
}

export function daysUntil(date: string) {
  const end = new Date(date + "T23:59:59");
  return Math.ceil((end.getTime() - Date.now()) / 86400000);
}

export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  return ((parts[0][0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : parts[0][1] ?? "")).toUpperCase();
}

export function firstName(name: string) {
  return name.trim().split(/\s+/)[0] ?? name;
}

/** Value for a datetime-local input from an ISO instant, in the browser's time zone. */
export function toLocalInput(iso: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** InternLink is for third- and fourth-year students only (the API enforces the same rule). */
export const YEARS_OF_STUDY = [3, 4] as const;
