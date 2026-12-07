"use client";

import Link from "next/link";
import { BarChart3, Briefcase, Building2, Megaphone, ScrollText } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { fmtNumber } from "@/lib/format";
import { useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import type { ApplicationStatus, ManageStats, NameCount } from "@/lib/types";
import { Page } from "@/components/shell";
import { Button, ErrorNote, Skeleton, StatCard, StatusChip, Tip } from "@/components/ui";

function Bars({ rows, total }: { rows: NameCount[]; total: number }) {
  const { t } = useI18n();
  if (rows.length === 0) return <p className="ui-muted">{t("No data yet.")}</p>;
  return (
    <ul className="flex flex-col gap-3">
      {rows.map((r) => (
        <li key={r.name} className="flex flex-col gap-1">
          <div className="flex justify-between gap-3">
            <span>{t(r.name)}</span>
            <span className="ui-medium">{r.count}</span>
          </div>
          <div className="ui-bar" aria-hidden>
            <span style={{ width: `${total ? Math.max(4, (r.count / total) * 100) : 0}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function ManageHome() {
  const { t, locale } = useI18n();
  const { user } = useAuth();
  const { data: s, error, loading } = useApi<ManageStats>("/api/manage/stats");
  const isAdmin = user?.role === "SUPER_ADMIN";
  const statuses: ApplicationStatus[] = ["SUBMITTED", "UNDER_REVIEW", "INTERVIEW", "ACCEPTED", "DECLINED", "WITHDRAWN"];

  return (
    <Page
      title={t("Dashboard")}
      actions={
        isAdmin ? (
          <>
            <Button icon={Briefcase} href="/manage/internships">
              {t("Internships")}
            </Button>
            <Button icon={BarChart3} href="/manage/reports">
              {t("Reports")}
            </Button>
          </>
        ) : undefined
      }
    >
      <nav className="ui-mobile-only flex-wrap gap-2" aria-label={t("More sections")}>
        {!isAdmin && (
          <>
            <Button small icon={Briefcase} href="/manage/internships">
              {t("Internships")}
            </Button>
            <Button small icon={BarChart3} href="/manage/reports">
              {t("Reports")}
            </Button>
          </>
        )}
        {isAdmin && (
          <>
            <Button small icon={Megaphone} href="/manage/announcements">
              {t("Announcements")}
            </Button>
            <Button small icon={ScrollText} href="/manage/audit">
              {t("Audit log")}
            </Button>
          </>
        )}
      </nav>
      {error && <ErrorNote message={error.message} />}
      {loading && !s ? (
        <Skeleton height={320} />
      ) : s ? (
        <>
          {s.pendingCompanies > 0 && (
            <Tip
              info
              icon={Building2}
              action={
                <Link className="ui-link" href="/manage/companies?status=PENDING">
                  {t("Review companies")}
                </Link>
              }
            >
              {s.pendingCompanies === 1 ? t("1 company is waiting for verification.") : t("{n} companies are waiting for verification.", { n: s.pendingCompanies })}
            </Tip>
          )}
          <div className="ui-grid-4">
            <StatCard num={fmtNumber(s.students, locale)} label={t("Students")} href="/manage/students" />
            <StatCard num={fmtNumber(s.verifiedCompanies, locale)} label={t("Verified companies")} href="/manage/companies?status=VERIFIED" />
            <StatCard num={fmtNumber(s.openInternships, locale)} label={t("Open internships")} href="/manage/internships" />
            <StatCard num={fmtNumber(s.placements, locale)} label={t("Students placed")} href="/manage/applications?status=ACCEPTED" />
          </div>
          <div className="ui-grid-3">
            <section className="ui-card ui-pad flex flex-col gap-4">
              <h2 className="ui-heading-s">{t("Applications by status")}</h2>
              <ul className="flex flex-col gap-3">
                {statuses.map((st) => (
                  <li key={st}>
                    <Link href={`/manage/applications?status=${st}`} className="flex items-center justify-between gap-3 hover:underline">
                      <StatusChip status={st} />
                      <span className="ui-medium">{s.applicationsByStatus[st] ?? 0}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="ui-muted">{t("{n} applications in total", { n: s.applications })}</div>
            </section>
            <section className="ui-card ui-pad flex flex-col gap-4">
              <h2 className="ui-heading-s">{t("Skills companies ask for")}</h2>
              <Bars rows={s.topSkills} total={Math.max(...s.topSkills.map((r) => r.count), 1)} />
            </section>
            <section className="ui-card ui-pad flex flex-col gap-4">
              <h2 className="ui-heading-s">{t("Placements by department")}</h2>
              <Bars rows={s.placementsByDepartment} total={Math.max(s.placements, 1)} />
            </section>
          </div>
          {isAdmin && (
            <div className="ui-grid-4">
              <StatCard num={s.companies} label={t("Company accounts")} href="/manage/users?role=COMPANY" />
              <StatCard num={s.totalInternships} label={t("Internships posted")} href="/manage/internships" />
              <StatCard num={s.coordinators} label={t("Coordinators")} href="/manage/users?role=COORDINATOR" />
              <StatCard num={s.admins} label={t("Super admins")} href="/manage/users?role=SUPER_ADMIN" />
            </div>
          )}
        </>
      ) : null}
    </Page>
  );
}
