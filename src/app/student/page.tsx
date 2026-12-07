"use client";

import Link from "next/link";
import { ArrowRight, Megaphone, Search, Send } from "lucide-react";
import { useCallback } from "react";
import { useAuth } from "@/lib/auth";
import { firstName, fmtDate, fmtDateTime } from "@/lib/format";
import { useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import type { InternshipSummary, StudentDashboard } from "@/lib/types";
import { useStudentActions } from "@/components/internships";
import { Page } from "@/components/shell";
import { Button, CompanyLogo, EmptyState, ErrorNote, ICON, InternshipCard, Skeleton, StatCard, StatusChip, Tip } from "@/components/ui";

function greeting(t: (s: string, v?: Record<string, string>) => string, name: string) {
  const h = new Date().getHours();
  const key = h < 12 ? "Good morning, {name}" : h < 18 ? "Good afternoon, {name}" : "Good evening, {name}";
  return t(key, { name });
}

export default function StudentHome() {
  const { t, locale } = useI18n();
  const { user } = useAuth();
  const { data, setData, error, loading } = useApi<StudentDashboard>("/api/student/dashboard");
  const update = useCallback(
    (id: number, patch: Partial<InternshipSummary>) =>
      setData((d) => (d ? { ...d, recommended: d.recommended.map((i) => (i.id === id ? { ...i, ...patch } : i)) } : d)),
    [setData],
  );
  const { toggleList, toggleSave, busy } = useStudentActions(update);

  const c = data?.applicationCounts;
  const sent = c ? Object.entries(c).filter(([k]) => k !== "WITHDRAWN").reduce((a, [, v]) => a + v, 0) : 0;

  return (
    <Page title={t("Home")}>
      <h2 className="ui-display-m">{greeting(t, firstName(data?.fullName ?? user?.fullName ?? ""))}</h2>
      {error && <ErrorNote message={error.message} />}
      {loading && !data ? (
        <Skeleton height={320} />
      ) : data ? (
        <>
          {!data.readyToApply && (
            <Tip
              action={
                <Link className="ui-link" href="/student/profile">
                  {t("Finish my profile")}
                </Link>
              }
            >
              {t("Your profile is {n}% done. Finish it and add your CV so you can send applications.", { n: data.profileCompletion })}
            </Tip>
          )}
          {data.announcements.map((a) => (
            <Tip key={a.id} info icon={Megaphone}>
              <span className="ui-medium">{a.title}</span>
              {a.body && <span className="ui-soft"> {a.body}</span>}
            </Tip>
          ))}
          <div className="ui-grid-4">
            <StatCard num={data.inList} label={t("In my list")} href="/student/list" />
            <StatCard num={sent} label={t("Applications sent")} href="/student/applications" />
            <StatCard num={c?.INTERVIEW ?? 0} label={t("Interviews")} href="/student/applications" />
            <StatCard num={c?.ACCEPTED ?? 0} label={t("Accepted")} href="/student/applications" />
          </div>
          {data.inList > 0 && (
            <div className="ui-cartbar">
              <span className="flex items-center gap-3">
                <Send {...ICON} />
                {data.inList === 1 ? t("1 internship in My list") : t("{n} internships in My list", { n: data.inList })}
              </span>
              <Button variant="ondark" small href="/student/list">
                {t("Review and send")}
              </Button>
            </div>
          )}
          <section className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="ui-heading-m">{t("Recommended for you")}</h2>
              <Link className="ui-link" href="/student/internships">
                {t("See all")}
                <span className="ui-link-chev">
                  <ArrowRight {...ICON} />
                </span>
              </Link>
            </div>
            {data.recommended.length === 0 ? (
              <EmptyState icon={Search} title={t("No open internships right now")} text={t("New ICT internships appear here as companies post them.")} />
            ) : (
              <div className="ui-grid-3">
                {data.recommended.map((i) => (
                  <InternshipCard key={i.id} internship={i} href={`/student/internships/${i.id}`} busy={busy === i.id} onToggleList={() => toggleList(i)} onToggleSave={() => toggleSave(i)} />
                ))}
              </div>
            )}
          </section>
          <section className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="ui-heading-m">{t("Recent applications")}</h2>
              <Link className="ui-link" href="/student/applications">
                {t("See all")}
                <span className="ui-link-chev">
                  <ArrowRight {...ICON} />
                </span>
              </Link>
            </div>
            {data.recent.length === 0 ? (
              <EmptyState icon={Send} title={t("No applications yet")} text={t("Add internships to My list, then send them together.")} />
            ) : (
              <div className="flex flex-col gap-3">
                {data.recent.map((a) => (
                  <Link key={a.id} href={`/student/applications/${a.id}`} className="ui-row-card hover:shadow-raised flex-wrap">
                    <CompanyLogo company={a.internship.company} size={40} />
                    <div className="min-w-0 flex-1">
                      <div className="ui-medium">{a.internship.title}</div>
                      <div className="ui-muted">
                        {a.internship.company.name}
                        {a.status === "INTERVIEW" && a.interviewAt ? ` · ${t("Interview {date}", { date: fmtDateTime(a.interviewAt, locale) })}` : ` · ${t("Updated {date}", { date: fmtDate(a.updatedAt, locale) })}`}
                      </div>
                    </div>
                    <StatusChip status={a.status} />
                  </Link>
                ))}
              </div>
            )}
          </section>
        </>
      ) : null}
    </Page>
  );
}
