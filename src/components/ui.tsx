"use client";

import Link from "next/link";
import {
  Banknote,
  Bookmark,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  Circle,
  Clock,
  Eye,
  EyeOff,
  Info,
  Lightbulb,
  Link2,
  Loader2,
  MapPin,
  Plus,
  Send,
  ShieldCheck,
  Undo2,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import { forwardRef, useEffect, useRef, useState, type KeyboardEvent, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { apiUrl } from "@/lib/api";
import { daysUntil, fmtDate, fmtRwf, initials } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import type { ApplicationEvent, ApplicationStatus, CompanyBrief, InternshipSummary, WorkMode } from "@/lib/types";

export const ICON = { strokeWidth: 1.75, "aria-hidden": true } as const;

export function cx(...parts: (string | number | false | null | undefined)[]) {
  return parts.filter(Boolean).join(" ");
}

// ---------- brand ----------

export function Logo({ light = false, href = "/" }: { light?: boolean; href?: string }) {
  return (
    <Link className={cx("ui-logo", light && "ui-logo-light")} href={href} aria-label="UR InternLink home">
      <span className="ui-logo-mark">
        <Link2 {...ICON} />
      </span>
      <span className="ui-logo-word">UR InternLink</span>
    </Link>
  );
}

// ---------- buttons ----------

type Variant = "primary" | "secondary" | "danger" | "added" | "ondark";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  small?: boolean;
  block?: boolean;
  icon?: LucideIcon;
  loading?: boolean;
  href?: string;
}

export function Button({ variant = "secondary", small, block, icon: Icon, loading, href, children, className, disabled, ...rest }: ButtonProps) {
  const cls = cx("ui-btn", `ui-btn-${variant}`, small && "ui-btn-s", block && "ui-btn-block", className);
  const inner = (
    <>
      {loading ? <Loader2 {...ICON} className="animate-spin" /> : Icon ? <Icon {...ICON} /> : null}
      <span>{children}</span>
    </>
  );
  if (href) {
    return (
      <Link href={href} className={cls}>
        {inner}
      </Link>
    );
  }
  return (
    <button type="button" className={cls} disabled={disabled || loading} {...rest}>
      {inner}
    </button>
  );
}

export function TextButton({ danger, icon: Icon, children, className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { danger?: boolean; icon?: LucideIcon }) {
  return (
    <button type="button" className={cx("ui-textbtn", danger && "ui-textbtn-danger", className)} {...rest}>
      {Icon && <Icon {...ICON} />}
      <span>{children}</span>
    </button>
  );
}

// ---------- forms ----------

/** Red asterisk for required fields. Screen readers hear "required" instead of "star". */
export function RequiredMark() {
  const { t } = useI18n();
  return (
    <>
      <span className="ui-req" aria-hidden="true">
        *
      </span>
      <span className="sr-only">{t("required")}</span>
    </>
  );
}

/** One line that explains the asterisk; put it at the top of forms that mix required and other fields. */
export function RequiredNote() {
  const { t } = useI18n();
  return (
    <p className="ui-muted text-sm">
      <span className="ui-req" aria-hidden="true">
        *
      </span>{" "}
      {t("Required")}
    </p>
  );
}

export function Field({
  label,
  htmlFor,
  help,
  error,
  required,
  children,
  className,
}: {
  label?: ReactNode;
  htmlFor?: string;
  help?: ReactNode;
  error?: string | null;
  required?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cx("ui-field", error && "is-error", className)}>
      {label && (
        <label className="ui-label" htmlFor={htmlFor}>
          {label}
          {required && <RequiredMark />}
        </label>
      )}
      {children}
      {(error || help) && (
        <div className="ui-help" id={htmlFor ? `${htmlFor}-help` : undefined}>
          {error ? <XCircle {...ICON} /> : <Info {...ICON} />}
          <span>{error || help}</span>
        </div>
      )}
    </div>
  );
}

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(function Input({ className, ...rest }, ref) {
  return <input ref={ref} className={cx("ui-input", className)} {...rest} />;
});

/** Password field with a Show/Hide control, so people can check what they typed (accessible authentication). */
export const PasswordInput = forwardRef<HTMLInputElement, Omit<InputHTMLAttributes<HTMLInputElement>, "type">>(function PasswordInput({ className, ...rest }, ref) {
  const { t } = useI18n();
  const [shown, setShown] = useState(false);
  return (
    <div className="relative">
      <input ref={ref} type={shown ? "text" : "password"} className={cx("ui-input", className)} style={{ paddingRight: 88 }} {...rest} />
      <button
        type="button"
        className="ui-textbtn absolute right-3 top-1/2 -translate-y-1/2"
        style={{ minHeight: 40, padding: "0 6px" }}
        aria-pressed={shown}
        aria-label={shown ? t("Hide password") : t("Show password")}
        onClick={() => setShown((v) => !v)}
      >
        {shown ? <EyeOff {...ICON} /> : <Eye {...ICON} />}
        <span className="text-sm">{shown ? t("Hide") : t("Show")}</span>
      </button>
    </div>
  );
});

export const TextArea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(function TextArea({ className, ...rest }, ref) {
  return <textarea ref={ref} className={cx("ui-input", className)} {...rest} />;
});

export function Select({
  options,
  placeholder,
  className,
  ...rest
}: SelectHTMLAttributes<HTMLSelectElement> & { options: { value: string; label: string }[]; placeholder?: string }) {
  return (
    <div className="ui-selectwrap">
      <select className={cx("ui-input", className)} {...rest}>
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown {...ICON} />
    </div>
  );
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} className={cx("ui-toggle", on && "is-on")} onClick={() => onChange(!on)} />
  );
}

export function Checkbox({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <button type="button" role="checkbox" aria-checked={checked} className="ui-checkbox" onClick={() => onChange(!checked)}>
      <span className={cx("ui-box", checked && "is-on")}>
        <Check {...ICON} />
      </span>
      <span>{children}</span>
    </button>
  );
}

export function Seg<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; label: string; count?: number }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  // Keep the selected segment in view when the control scrolls sideways on a phone.
  useEffect(() => {
    const on = box.current?.querySelector<HTMLElement>("[aria-selected='true']");
    const el = box.current;
    if (on && el && el.scrollWidth > el.clientWidth) el.scrollTo({ left: on.offsetLeft - 16, behavior: "smooth" });
  }, [value]);
  // Arrow keys move between segments, like other tab controls.
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft" && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault();
    const i = options.findIndex((o) => o.value === value);
    const n = e.key === "Home" ? 0 : e.key === "End" ? options.length - 1 : (i + (e.key === "ArrowRight" ? 1 : -1) + options.length) % options.length;
    onChange(options[n].value);
    requestAnimationFrame(() => box.current?.querySelectorAll<HTMLElement>("[role='tab']")[n]?.focus());
  };
  return (
    <div ref={box} className="ui-seg" role="tablist" aria-label={label} onKeyDown={onKey}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="tab"
          aria-selected={o.value === value}
          tabIndex={o.value === value ? 0 : -1}
          className={cx(o.value === value && "is-on")}
          onClick={() => onChange(o.value)}
        >
          {o.label}
          {o.count != null && <span className="ui-seg-count">{o.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function Chip({ selected, onClick, children, white }: { selected?: boolean; onClick?: () => void; children: ReactNode; white?: boolean }) {
  return (
    <button type="button" aria-pressed={!!selected} className={cx("ui-chip", selected && "is-selected", white && "ui-chip-white")} onClick={onClick}>
      {selected && <Check {...ICON} />}
      {children}
    </button>
  );
}

export function StaticChip({ children, success }: { children: ReactNode; success?: boolean }) {
  return <span className={cx("ui-chip ui-chip-static", success && "ui-chip-success")}>{children}</span>;
}

// ---------- feedback ----------

export function Tip({ children, info, icon: Icon = Lightbulb, action }: { children: ReactNode; info?: boolean; icon?: LucideIcon; action?: ReactNode }) {
  return (
    <div className={cx("ui-tip", info && "ui-tip-info")}>
      <Icon {...ICON} />
      <div>{children}</div>
      {action}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, text, action }: { icon: LucideIcon; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="ui-empty">
      <Icon {...ICON} />
      <div className="ui-heading-s">{title}</div>
      {text && <p className="ui-muted max-w-prose">{text}</p>}
      {action}
    </div>
  );
}

export function ErrorNote({ message }: { message: string }) {
  return (
    <div className="ui-tip" style={{ background: "var(--red-50)" }} role="alert">
      <XCircle {...ICON} style={{ color: "var(--red-600)" }} />
      <div>{message}</div>
    </div>
  );
}

export function Skeleton({ height = 120, className }: { height?: number; className?: string }) {
  return <div className={cx("ui-skeleton", className)} style={{ height }} aria-hidden />;
}

export function Loading() {
  const { t } = useI18n();
  return (
    <div className="flex items-center gap-3 text-grey-500 py-12 justify-center" role="status">
      <Loader2 {...ICON} className="animate-spin" />
      <span>{t("Loading…")}</span>
    </div>
  );
}

// ---------- people and companies ----------

export function Avatar({ name, size, ink }: { name: string; size?: 56 | 72; ink?: boolean }) {
  return (
    <span className={cx("ui-avatar", size && `ui-avatar-${size}`, ink && "ui-avatar-ink")} aria-hidden>
      {initials(name)}
    </span>
  );
}

const LOGO_TONES = ["", "ui-clogo-green", "ui-clogo-mist", "ui-clogo-tint"];

export function CompanyLogo({ company, size }: { company: Pick<CompanyBrief, "id" | "name" | "logoUrl">; size?: 40 | 72 }) {
  const cls = cx("ui-clogo", size && `ui-clogo-${size}`, !company.logoUrl && LOGO_TONES[company.id % LOGO_TONES.length]);
  if (company.logoUrl) {
    return (
      <span className={cls} style={{ background: "var(--white)", boxShadow: "inset 0 0 0 1px var(--grey-100)", overflow: "hidden" }} aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={apiUrl(company.logoUrl)} alt="" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
      </span>
    );
  }
  return (
    <span className={cls} aria-hidden>
      {initials(company.name)}
    </span>
  );
}

// ---------- status ----------

const STATUS: Record<ApplicationStatus, { icon: LucideIcon; cls: string; label: string }> = {
  SUBMITTED: { icon: Send, cls: "ui-status-submitted", label: "Submitted" },
  UNDER_REVIEW: { icon: Eye, cls: "ui-status-review", label: "Under review" },
  INTERVIEW: { icon: Calendar, cls: "ui-status-interview", label: "Interview" },
  ACCEPTED: { icon: CheckCircle2, cls: "ui-status-accepted", label: "Accepted" },
  DECLINED: { icon: XCircle, cls: "ui-status-declined", label: "Declined" },
  WITHDRAWN: { icon: Undo2, cls: "ui-status-withdrawn", label: "Withdrawn" },
};

export function statusLabel(status: ApplicationStatus) {
  return STATUS[status].label;
}

export function StatusChip({ status }: { status: ApplicationStatus }) {
  const { t } = useI18n();
  const s = STATUS[status];
  return (
    <span className={cx("ui-status", s.cls)}>
      <s.icon {...ICON} />
      <span>{t(s.label)}</span>
    </span>
  );
}

/** Submitted → Under review → Interview → Decision, with the date each step happened. */
export function StatusTracker({ status, events, vertical }: { status: ApplicationStatus; events: ApplicationEvent[]; vertical?: boolean }) {
  const { t, locale } = useI18n();
  const dateOf = (s: ApplicationStatus) => {
    const e = [...events].reverse().find((x) => x.status === s);
    return e ? fmtDate(e.at, locale) : "";
  };
  const reached = new Set(events.map((e) => e.status));
  const order: ApplicationStatus[] = ["SUBMITTED", "UNDER_REVIEW", "INTERVIEW"];
  const finalStatus: ApplicationStatus | null = status === "ACCEPTED" || status === "DECLINED" || status === "WITHDRAWN" ? status : null;
  const currentIndex = finalStatus ? 3 : order.indexOf(status);
  const steps = order.map((s, i) => {
    const done = i < currentIndex || (finalStatus !== null && reached.has(s));
    const current = !finalStatus && i === currentIndex;
    return { key: s, label: t(STATUS[s].label), date: dateOf(s), state: done ? "is-done" : current ? "is-current" : "is-upcoming", skipped: finalStatus !== null && !reached.has(s) };
  });
  const visible = steps.filter((s) => !s.skipped);
  const last = finalStatus
    ? {
        key: finalStatus,
        label: t(STATUS[finalStatus].label),
        date: dateOf(finalStatus),
        state: finalStatus === "ACCEPTED" ? "is-accepted" : finalStatus === "DECLINED" ? "is-declined" : "is-done",
      }
    : { key: "DECISION", label: t("Decision"), date: "", state: "is-upcoming" };
  const all = [...visible, last];
  return (
    <div className="ui-cq">
    <ol className={cx("ui-tracker", vertical && "ui-tracker-v")} aria-label={t("Application progress")}>
      {all.map((s) => (
        <li key={s.key} className={cx("ui-tstep", s.state)} aria-current={s.state === "is-current" ? "step" : undefined}>
          <span className="ui-tdot">
            {s.state === "is-declined" ? <XCircle {...ICON} /> : s.state !== "is-current" && s.state !== "is-upcoming" ? <Check {...ICON} /> : null}
          </span>
          <div className="ui-tlabel">{s.label}</div>
          {s.date && <div className="ui-tdate">{s.date}</div>}
        </li>
      ))}
    </ol>
    </div>
  );
}

export function Stepper({ steps, current, done }: { steps: string[]; current: number; done: boolean[] }) {
  const { t } = useI18n();
  return (
    <div className="ui-cq">
    <ol className="ui-stepper" aria-label={t("Profile steps")}>
      {steps.map((s, i) => (
        <li key={s} className={cx("ui-sstep", done[i] && "is-done", i === current && "is-current")} aria-current={i === current ? "step" : undefined}>
          <span className="ui-snum">{done[i] ? <Check {...ICON} /> : i + 1}</span>
          <span className="sr-only">{done[i] ? t("done") : t("to do")}</span>
          <span className="ui-slabel">{s}</span>
        </li>
      ))}
    </ol>
    </div>
  );
}

// ---------- cards ----------

export function StatCard({ num, label, href }: { num: ReactNode; label: string; href?: string }) {
  const body = (
    <>
      <span className="ui-stat-num">{num}</span>
      <span className="ui-stat-label">{label}</span>
    </>
  );
  return href ? (
    <Link className="ui-stat" href={href}>
      {body}
    </Link>
  ) : (
    <div className="ui-stat">{body}</div>
  );
}

export function workModeLabel(mode: WorkMode) {
  return mode === "ONSITE" ? "On site" : mode === "REMOTE" ? "Remote" : "Hybrid";
}

export function DeadlineText({ deadline }: { deadline: string }) {
  const { t, locale } = useI18n();
  const days = daysUntil(deadline);
  const text = days < 0 ? t("Closed {date}", { date: fmtDate(deadline, locale) }) : days <= 3 ? (days <= 0 ? t("Closes today") : t("Closes in {n} days", { n: days })) : t("Closes {date}", { date: fmtDate(deadline, locale) });
  return (
    <span className="ui-deadline">
      <Calendar {...ICON} />
      {text}
    </span>
  );
}

export function InternshipMeta({ i }: { i: Pick<InternshipSummary, "district" | "durationMonths" | "paid" | "stipendRwf" | "workMode"> }) {
  const { t, locale } = useI18n();
  return (
    <div className="ui-meta">
      <span>
        <MapPin {...ICON} />
        {i.district}
        {i.workMode !== "ONSITE" ? ` · ${t(workModeLabel(i.workMode))}` : ""}
      </span>
      <span>
        <Clock {...ICON} />
        {i.durationMonths === 1 ? t("1 month") : t("{n} months", { n: i.durationMonths })}
      </span>
      <span>
        <Banknote {...ICON} />
        {i.paid ? (i.stipendRwf ? fmtRwf(i.stipendRwf, locale) : t("Paid")) : t("Unpaid")}
      </span>
    </div>
  );
}

export function InternshipCard({
  internship: i,
  href,
  onToggleList,
  onToggleSave,
  busy,
  footer,
}: {
  internship: InternshipSummary;
  href: string;
  onToggleList?: () => void;
  onToggleSave?: () => void;
  busy?: boolean;
  footer?: ReactNode;
}) {
  const { t } = useI18n();
  return (
    <article className="ui-icard">
      <div className="ui-icard-top">
        <CompanyLogo company={i.company} />
        <div className="ui-icard-co">
          <span>{i.company.name}</span>
          {i.company.verified && <ShieldCheck {...ICON} aria-label={t("Verified company")} />}
        </div>
        {onToggleSave && (
          <button type="button" className={cx("ui-bookmark", i.saved && "is-on")} aria-pressed={i.saved} aria-label={i.saved ? t("Saved") : t("Save for later")} onClick={onToggleSave}>
            <Bookmark {...ICON} />
          </button>
        )}
      </div>
      <h3 className="ui-icard-title">
        <Link href={href}>{i.title}</Link>
      </h3>
      <InternshipMeta i={i} />
      {i.matchScore != null && i.matchScore > 0 && (
        <span className="ui-green ui-medium">{t("Matches {n}% of your skills", { n: i.matchScore })}</span>
      )}
      <DeadlineText deadline={i.deadline} />
      {footer}
      {onToggleList &&
        (i.applied ? (
          <Button small block variant="added" icon={Check} disabled>
            {t("Applied")}
          </Button>
        ) : (
          <Button small block variant={i.inList ? "added" : "secondary"} icon={i.inList ? Check : Plus} onClick={onToggleList} loading={busy} disabled={!i.acceptingApplications && !i.inList}>
            {i.inList ? t("In my list") : t("Add to my list")}
          </Button>
        ))}
    </article>
  );
}

export function Dot() {
  return <Circle {...ICON} style={{ width: 6, height: 6 }} />;
}
