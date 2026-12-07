"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Bookmark, Briefcase, Building2, Calendar, Check, CheckCircle2, Globe, MapPin, Plus, Search, ShieldCheck, Users } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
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
  Chip,
  CompanyLogo,
  DeadlineText,
  EmptyState,
  ErrorNote,
  ICON,
  InternshipCard,
  InternshipMeta,
  Seg,
  Select,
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
  const [showAllSkills, setShowAllSkills] = useState(false);
  const query = useDebounced(q, 350);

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
  const shownSkills = showAllSkills ? skillOptions : skillOptions.slice(0, 12);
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
        <div className="ui-card ui-pad flex flex-col gap-4">
          <div className="ui-input" style={{ height: 52 }}>
            <Search {...ICON} />
            <input
              aria-label={t("Search internships")}
              className="flex-1 outline-none bg-transparent"
              placeholder={t("Search by title, company or keyword")}
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <div className="grid gap-3 md:grid-cols-4">
            <Select aria-label={t("District")} value={district} onChange={(e) => setDistrict(e.target.value)} placeholder={t("Any district")} options={(meta?.districts ?? []).map((d) => ({ value: d, label: d }))} />
            <Select
              aria-label={t("Pay")}
              value={paid}
              onChange={(e) => setPaid(e.target.value)}
              placeholder={t("Paid or unpaid")}
              options={[
                { value: "true", label: t("Paid") },
                { value: "false", label: t("Unpaid") },
              ]}
            />
            <Select aria-label={t("Duration")} value={maxMonths} onChange={(e) => setMaxMonths(e.target.value)} placeholder={t("Any duration")} options={DURATIONS.map((m) => ({ value: String(m), label: t("Up to {n} months", { n: m }) }))} />
            <Select
              aria-label={t("Work mode")}
              value={workMode}
              onChange={(e) => setWorkMode(e.target.value)}
              placeholder={t("Any work mode")}
              options={(["ONSITE", "HYBRID", "REMOTE"] as const).map((m) => ({ value: m, label: t(workModeLabel(m)) }))}
            />
          </div>
          <div className="flex flex-col gap-2">
            <span className="ui-label">{t("Skills")}</span>
            <div className="ui-chips">
              {shownSkills.map((s) => (
                <Chip key={s} selected={skills.includes(s)} onClick={() => setSkills((all) => (all.includes(s) ? all.filter((x) => x !== s) : [...all, s]))}>
                  {s}
                </Chip>
              ))}
              {skillOptions.length > 12 && (
                <button type="button" className="ui-textbtn" onClick={() => setShowAllSkills((v) => !v)}>
                  <span>{showAllSkills ? t("Show fewer") : t("Show all skills")}</span>
                </button>
              )}
            </div>
          </div>
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <span className="ui-muted" aria-live="polite">
              {loading && page === 0 ? t("Searching…") : total === 1 ? t("1 internship") : t("{n} internships", { n: total })}
            </span>
            <div className="flex items-center gap-4 flex-wrap">
              {anyFilter ? (
                <button
                  type="button"
                  className="ui-textbtn"
                  onClick={() => {
                    setQ("");
                    setDistrict("");
                    setPaid("");
                    setMaxMonths("");
                    setWorkMode("");
                    setSkills([]);
                  }}
                >
                  <span>{t("Clear filters")}</span>
                </button>
              ) : null}
              <Seg
                label={t("Sort")}
                value={sort}
                onChange={setSort}
                options={[
                  { value: "newest", label: t("Newest") },
                  { value: "deadline", label: t("Closing soon") },
                ]}
              />
            </div>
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
