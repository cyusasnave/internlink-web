"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Bookmark, Briefcase, Building2, Calendar, Check, CheckCircle2, ChevronDown, Globe, MapPin, Plus, Search, ShieldCheck, Users, X } from "lucide-react";
import { useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { api, ApiError, qs } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { fmtDate, fmtRwf } from "@/lib/format";
import { useApi, useDebounced, useMeta } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { useToast } from "@/lib/toast";
import type { InternshipDetail, InternshipSummary, Page } from "@/lib/types";
import { setListCount } from "./shell";
import {
  Button,
  CompanyLogo,
  cx,
  DeadlineText,
  EmptyState,
  ErrorNote,
  ICON,
  InternshipCard,
  InternshipMeta,
  Seg,
  Skeleton,
  StaticChip,
  workModeLabel,
} from "./ui";

/** Add/remove from My list and Saved, with Undo. Works on any list of internships. */
export function useStudentActions(update: (id: number, patch: Partial<InternshipSummary>) => void) {
  const { user } = useAuth();
  const { t } = useI18n();
  const toast = useToast();
  const router = useRouter();
  const [busy, setBusy] = useState<number | null>(null);
  const isStudent = user?.role === "STUDENT";

  const requireStudent = useCallback(() => {
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(window.location.pathname)}`);
      return false;
    }
    return user.role === "STUDENT";
  }, [user, router]);

  const toggleList = useCallback(
    async (i: InternshipSummary) => {
      if (!requireStudent()) return;
      setBusy(i.id);
      try {
        if (i.inList) {
          const list = await api.del<InternshipSummary[]>(`/api/student/list/${i.id}`);
          setListCount(list.length);
          update(i.id, { inList: false });
          toast.show(t("Removed from My list."), {
            label: t("Undo"),
            onClick: async () => {
              const again = await api.post<InternshipSummary[]>(`/api/student/list/${i.id}`).catch(() => null);
              if (again) {
                setListCount(again.length);
                update(i.id, { inList: true });
              }
            },
          });
        } else {
          const list = await api.post<InternshipSummary[]>(`/api/student/list/${i.id}`);
          setListCount(list.length);
          update(i.id, { inList: true });
          toast.show(t("Added to My list."), { label: t("Open my list"), onClick: () => router.push("/student/list") });
        }
      } catch (e) {
        toast.show(e instanceof ApiError ? e.message : t("Something went wrong. Try again."));
      } finally {
        setBusy(null);
      }
    },
    [requireStudent, update, toast, t, router],
  );

  const toggleSave = useCallback(
    async (i: InternshipSummary) => {
      if (!requireStudent()) return;
      const on = !i.saved;
      update(i.id, { saved: on });
      try {
        if (on) await api.post(`/api/student/saved/${i.id}`);
        else await api.del(`/api/student/saved/${i.id}`);
        toast.show(on ? t("Saved for later.") : t("Removed from saved."), {
          label: t("Undo"),
          onClick: async () => {
            update(i.id, { saved: !on });
            if (on) await api.del(`/api/student/saved/${i.id}`).catch(() => {});
            else await api.post(`/api/student/saved/${i.id}`).catch(() => {});
          },
        });
      } catch (e) {
        update(i.id, { saved: !on });
        toast.show(e instanceof ApiError ? e.message : t("Something went wrong. Try again."));
      }
    },
    [requireStudent, update, toast, t],
  );

  return { toggleList, toggleSave, busy, isStudent, signedIn: !!user };
}

const DURATIONS = [3, 6, 12];

/** A filter button that opens a small menu (a bottom sheet on phones). Filled when a value is set. */
function FilterPill({
  label,
  value,
  display,
  wide,
  align,
  quiet,
  children,
}: {
  label: string;
  value: string | null;
  display?: string;
  wide?: boolean;
  align?: "end";
  quiet?: boolean;
  children: (close: () => void) => ReactNode;
}) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const id = useId();
  const close = useCallback(() => {
    setOpen(false);
    btn.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    const first = box.current?.querySelector<HTMLElement>(".ui-pop input, .ui-pop [aria-checked='true'], .ui-pop button");
    first?.focus();
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  return (
    <div className="ui-fpill-wrap" ref={box}>
      <button
        ref={btn}
        type="button"
        className={cx("ui-fpill", value && "is-active", quiet && "is-quiet")}
        aria-expanded={open}
        aria-controls={id}
        aria-label={value ? `${label}: ${value}` : quiet ? `${label}: ${display}` : label}
        onClick={() => setOpen((o) => !o)}
      >
        {quiet && <span className="ui-muted">{label}:</span>}
        <span>{value ?? display ?? label}</span>
        <ChevronDown {...ICON} className={cx("ui-fpill-chev", open && "is-open")} />
      </button>
      {open && (
        <>
          <div className="ui-pop-backdrop" aria-hidden onClick={() => setOpen(false)} />
          <div id={id} className={cx("ui-pop", wide && "is-wide", align === "end" && "is-end")} role="dialog" aria-label={label}>
            <div className="ui-pop-head">
              <span className="ui-heading-s">{label}</span>
              <button type="button" className="ui-iconbtn" aria-label={t("Close")} onClick={close}>
                <X {...ICON} />
              </button>
            </div>
            {children(close)}
          </div>
        </>
      )}
    </div>
  );
}

function OptionList({
  label,
  value,
  anyLabel,
  options,
  onPick,
}: {
  label: string;
  value: string;
  anyLabel?: string;
  options: { value: string; label: string }[];
  onPick: (v: string) => void;
}) {
  const all = anyLabel ? [{ value: "", label: anyLabel }, ...options] : options;
  return (
    <div className="ui-optlist" role="radiogroup" aria-label={label}>
      {all.map((o) => (
        <button key={o.value || "any"} type="button" role="radio" aria-checked={value === o.value} className="ui-opt" onClick={() => onPick(o.value)}>
          <span>{o.label}</span>
          {value === o.value && <Check {...ICON} />}
        </button>
      ))}
    </div>
  );
}

function SkillPicker({ options, value, onChange, onDone }: { options: string[]; value: string[]; onChange: (v: string[]) => void; onDone: () => void }) {
  const { t } = useI18n();
  const [find, setFind] = useState("");
  const shown = options.filter((s) => s.toLowerCase().includes(find.trim().toLowerCase()));
  const toggle = (s: string) => onChange(value.includes(s) ? value.filter((x) => x !== s) : [...value, s]);
  return (
    <div className="flex flex-col gap-3 min-h-0">
      <label className="ui-search ui-search-s">
        <Search {...ICON} />
        <input type="search" aria-label={t("Search skills")} placeholder={t("Search skills")} value={find} onChange={(e) => setFind(e.target.value)} />
      </label>
      <div className="ui-skillgrid" role="group" aria-label={t("Skills")}>
        {shown.length === 0 && <p className="ui-muted px-2 py-3">{t("No skills match.")}</p>}
        {shown.map((s) => (
          <button key={s} type="button" role="checkbox" aria-checked={value.includes(s)} className="ui-opt ui-opt-check" onClick={() => toggle(s)}>
            <span className={cx("ui-box", value.includes(s) && "is-on")} aria-hidden>
              <Check {...ICON} />
            </span>
            <span>{s}</span>
          </button>
        ))}
      </div>
      <div className="ui-pop-foot">
        <button type="button" className="ui-textbtn" disabled={!value.length} onClick={() => onChange([])}>
          <span>{t("Clear")}</span>
        </button>
        <Button small variant="primary" onClick={onDone}>
          {value.length ? t("Show results") : t("Done")}
        </Button>
      </div>
    </div>
  );
}

/** Search and filter ICT internships. Used on the public page and in the student portal. */
export function InternshipBrowser({ base, showSavedTab }: { base: string; showSavedTab?: boolean }) {
  const { t } = useI18n();
  const meta = useMeta();
  const { user } = useAuth();
  const [tab, setTab] = useState<"all" | "saved">("all");
  const [q, setQ] = useState("");
  const [district, setDistrict] = useState("");
  const [paid, setPaid] = useState("");
  const [maxMonths, setMaxMonths] = useState("");
  const [workMode, setWorkMode] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [sort, setSort] = useState<"newest" | "deadline">("newest");
  const [page, setPage] = useState(0);
  const [items, setItems] = useState<InternshipSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const query = useDebounced(q, 350);
  const searchBox = useRef<HTMLInputElement>(null);

  // Press "/" anywhere on the page to jump to search, as on many sites.
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      if (el.closest("input, textarea, select, [contenteditable='true']")) return;
      e.preventDefault();
      searchBox.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const filters = useMemo(
    () => ({ q: query, district, paid, maxMonths, workMode, skills, sort }),
    [query, district, paid, maxMonths, workMode, skills, sort],
  );

  useEffect(() => setPage(0), [filters, tab]);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    const req =
      tab === "saved"
        ? api.get<InternshipSummary[]>("/api/student/saved").then((list) => ({ content: list, totalElements: list.length, totalPages: 1 }))
        : api.get<Page<InternshipSummary>>(`/api/internships${qs({ ...filters, page, size: 12 })}`);
    req
      .then((p) => {
        if (!alive) return;
        setItems((prev) => (page > 0 && tab === "all" ? [...prev, ...p.content] : p.content));
        setTotal(p.totalElements);
        setTotalPages(p.totalPages);
        setError(null);
      })
      .catch((e) => alive && setError(e instanceof ApiError ? e.message : String(e)))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [filters, page, tab, user]);

  const update = useCallback((id: number, patch: Partial<InternshipSummary>) => {
    setItems((all) => all.map((i) => (i.id === id ? { ...i, ...patch } : i)));
  }, []);
  const { toggleList, toggleSave, busy, isStudent } = useStudentActions(update);

  const skillOptions = meta?.skills ?? [];
  const anyFilter = q || district || paid || maxMonths || workMode || skills.length;

  return (
    <div className="flex flex-col gap-6">
      {showSavedTab && (
        <Seg
          label={t("Show")}
          value={tab}
          onChange={setTab}
          options={[
            { value: "all", label: t("All internships") },
            { value: "saved", label: t("Saved") },
          ]}
        />
      )}
      {tab === "all" && (
        <div className="ui-finder">
          <label className="ui-search">
            <Search {...ICON} />
            <input
              ref={searchBox}
              type="search"
              enterKeyHint="search"
              aria-label={t("Search internships")}
              placeholder={t("Search by title, company or keyword")}
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            {!q && (
              <kbd className="ui-kbd" aria-hidden title={t("Press / to search")}>
                /
              </kbd>
            )}
            {q && (
              <button type="button" className="ui-search-clear" aria-label={t("Clear search")} onClick={() => setQ("")}>
                <X {...ICON} />
              </button>
            )}
          </label>
          <div className="ui-fbar" role="group" aria-label={t("Filters")}>
            <FilterPill label={t("District")} value={district || null}>
              {(close) => (
                <OptionList
                  label={t("District")}
                  value={district}
                  anyLabel={t("Any district")}
                  options={(meta?.districts ?? []).map((d) => ({ value: d, label: d }))}
                  onPick={(v) => {
                    setDistrict(v);
                    close();
                  }}
                />
              )}
            </FilterPill>
            <FilterPill label={t("Pay")} value={paid === "true" ? t("Paid") : paid === "false" ? t("Unpaid") : null}>
              {(close) => (
                <OptionList
                  label={t("Pay")}
                  value={paid}
                  anyLabel={t("Paid or unpaid")}
                  options={[
                    { value: "true", label: t("Paid") },
                    { value: "false", label: t("Unpaid") },
                  ]}
                  onPick={(v) => {
                    setPaid(v);
                    close();
                  }}
                />
              )}
            </FilterPill>
            <FilterPill label={t("Duration")} value={maxMonths ? t("Up to {n} months", { n: maxMonths }) : null}>
              {(close) => (
                <OptionList
                  label={t("Duration")}
                  value={maxMonths}
                  anyLabel={t("Any duration")}
                  options={DURATIONS.map((m) => ({ value: String(m), label: t("Up to {n} months", { n: m }) }))}
                  onPick={(v) => {
                    setMaxMonths(v);
                    close();
                  }}
                />
              )}
            </FilterPill>
            <FilterPill label={t("Work mode")} value={workMode ? t(workModeLabel(workMode as "ONSITE")) : null}>
              {(close) => (
                <OptionList
                  label={t("Work mode")}
                  value={workMode}
                  anyLabel={t("Any work mode")}
                  options={(["ONSITE", "HYBRID", "REMOTE"] as const).map((m) => ({ value: m, label: t(workModeLabel(m)) }))}
                  onPick={(v) => {
                    setWorkMode(v);
                    close();
                  }}
                />
              )}
            </FilterPill>
            <FilterPill label={t("Skills")} value={skills.length ? `${t("Skills")} · ${skills.length}` : null} wide>
              {(close) => <SkillPicker options={skillOptions} value={skills} onChange={setSkills} onDone={close} />}
            </FilterPill>
            {anyFilter ? (
              <button
                type="button"
                className="ui-textbtn ui-fclear"
                onClick={() => {
                  setQ("");
                  setDistrict("");
                  setPaid("");
                  setMaxMonths("");
                  setWorkMode("");
                  setSkills([]);
                }}
              >
                <span>{t("Clear all")}</span>
              </button>
            ) : null}
          </div>
          <div className="ui-fresult">
            <span className="ui-muted" aria-live="polite">
              {loading && page === 0 ? t("Searching…") : total === 1 ? t("1 internship") : t("{n} internships", { n: total })}
            </span>
            <FilterPill label={t("Sort")} value={null} display={sort === "newest" ? t("Newest") : t("Closing soon")} align="end" quiet>
              {(close) => (
                <OptionList
                  label={t("Sort")}
                  value={sort}
                  options={[
                    { value: "newest", label: t("Newest") },
                    { value: "deadline", label: t("Closing soon") },
                  ]}
                  onPick={(v) => {
                    setSort(v as "newest" | "deadline");
                    close();
                  }}
                />
              )}
            </FilterPill>
          </div>
        </div>
      )}
      {error && <ErrorNote message={error} />}
      {loading && page === 0 ? (
        <div className="ui-grid-3">
          {[0, 1, 2].map((n) => (
            <Skeleton key={n} height={280} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={tab === "saved" ? Bookmark : Search}
          title={tab === "saved" ? t("Nothing saved yet") : t("No internships match")}
          text={tab === "saved" ? t("Tap the bookmark on an internship to keep it here.") : t("Try fewer filters or another keyword.")}
        />
      ) : (
        <div className="ui-grid-3">
          {items.map((i) => (
            <InternshipCard
              key={i.id}
              internship={i}
              href={`${base}/${i.id}`}
              busy={busy === i.id}
              onToggleList={isStudent || !user ? () => toggleList(i) : undefined}
              onToggleSave={isStudent ? () => toggleSave(i) : undefined}
            />
          ))}
        </div>
      )}
      {tab === "all" && page + 1 < totalPages && (
        <div className="flex justify-center">
          <Button onClick={() => setPage((p) => p + 1)} loading={loading}>
            {t("Show more")}
          </Button>
        </div>
      )}
    </div>
  );
}

function TextBlock({ title, text }: { title: string; text: string | null }) {
  if (!text) return null;
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  return (
    <section className="flex flex-col gap-3">
      <h2 className="ui-heading-m">{title}</h2>
      {lines.length > 1 ? (
        <ul className="ui-checks">
          {lines.map((l) => (
            <li key={l} className="ui-check" style={{ fontSize: 16, lineHeight: "24px" }}>
              <Check {...ICON} />
              {l}
            </li>
          ))}
        </ul>
      ) : (
        <p className="ui-soft max-w-prose whitespace-pre-line">{text}</p>
      )}
    </section>
  );
}

/** One internship: what it is, who offers it and how to apply. */
export function InternshipDetailView({ id, backHref, applicationsBase }: { id: string; backHref: string; applicationsBase: string }) {
  const { t, locale } = useI18n();
  const { data, setData, error, loading } = useApi<InternshipDetail>(`/api/internships/${id}`);
  const update = useCallback(
    (_: number, patch: Partial<InternshipSummary>) => setData((d) => (d ? { ...d, summary: { ...d.summary, ...patch } } : d)),
    [setData],
  );
  const { toggleList, toggleSave, busy, isStudent, signedIn } = useStudentActions(update);

  if (loading && !data) return <Skeleton height={400} />;
  if (error || !data) return <ErrorNote message={error?.message ?? t("We could not find that internship.")} />;
  const i = data.summary;

  return (
    <div className="ui-split">
      <article className="ui-card ui-pad-l flex flex-col gap-8">
        <Link className="ui-textbtn" href={backHref}>
          <ArrowLeft {...ICON} />
          <span>{t("Back to internships")}</span>
        </Link>
        <header className="flex flex-col gap-4">
          <div className="ui-idrow flex items-center gap-4">
            <CompanyLogo company={i.company} size={72} />
            <div className="min-w-0">
              <div className="ui-icard-co" style={{ fontSize: 18 }}>
                <span>{i.company.name}</span>
                {i.company.verified && <ShieldCheck {...ICON} />}
              </div>
              <h1 className="ui-display-m">{i.title}</h1>
            </div>
          </div>
          <InternshipMeta i={i} />
          <DeadlineText deadline={i.deadline} />
          {i.skills.length > 0 && (
            <div className="ui-chips">
              {i.skills.map((s) => (
                <StaticChip key={s}>{s}</StaticChip>
              ))}
            </div>
          )}
        </header>
        <TextBlock title={t("About the internship")} text={data.description} />
        <TextBlock title={t("What you will do")} text={data.responsibilities} />
        <TextBlock title={t("What they look for")} text={data.requirements} />
        {data.companyDescription && <TextBlock title={t("About {company}", { company: i.company.name })} text={data.companyDescription} />}
      </article>
      <aside className="ui-sticky flex flex-col gap-4">
        <div className="ui-card ui-pad flex flex-col gap-4">
          <div className="ui-heading-s">{t("At a glance")}</div>
          <div className="ui-meta flex-col" style={{ gap: 10 }}>
            <span>
              <MapPin {...ICON} />
              {i.district} · {t(workModeLabel(i.workMode))}
            </span>
            <span>
              <Calendar {...ICON} />
              {data.startDate ? t("Starts {date}", { date: fmtDate(data.startDate, locale, true) }) : t("Start date to be agreed")}
            </span>
            <span>
              <Users {...ICON} />
              {i.slots === 1 ? t("1 place") : t("{n} places", { n: i.slots })}
            </span>
            <span>
              <Briefcase {...ICON} />
              {i.paid ? (i.stipendRwf ? t("{amount} a month", { amount: fmtRwf(i.stipendRwf, locale) }) : t("Paid")) : t("Unpaid")}
            </span>
            {i.company.website && (
              <span>
                <Globe {...ICON} />
                <a className="ui-link" href={i.company.website} target="_blank" rel="noreferrer">
                  {t("Company website")}
                </a>
              </span>
            )}
            {i.company.industry && (
              <span>
                <Building2 {...ICON} />
                {t(i.company.industry)}
              </span>
            )}
          </div>
          {data.myApplicationId ? (
            <Button variant="added" icon={CheckCircle2} href={`${applicationsBase}/${data.myApplicationId}`} block>
              {t("See my application")}
            </Button>
          ) : !signedIn ? (
            <Button variant="primary" block onClick={() => toggleList(i)}>
              {t("Sign in to apply")}
            </Button>
          ) : isStudent ? (
            <>
              <Button variant={i.inList ? "added" : "primary"} icon={i.inList ? Check : Plus} block loading={busy === i.id} disabled={!i.acceptingApplications && !i.inList} onClick={() => toggleList(i)}>
                {i.inList ? t("In my list") : t("Add to my list")}
              </Button>
              <Button icon={Bookmark} block onClick={() => toggleSave(i)}>
                {i.saved ? t("Saved") : t("Save for later")}
              </Button>
              {!i.acceptingApplications && <p className="ui-red">{t("This internship is no longer taking applications.")}</p>}
              {i.inList && (
                <Link className="ui-link" href="/student/list">
                  {t("Review and send")}
                </Link>
              )}
            </>
          ) : null}
        </div>
      </aside>
    </div>
  );
}
