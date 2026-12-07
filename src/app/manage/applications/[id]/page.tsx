"use client";

import Link from "next/link";
import { ArrowLeft, Calendar } from "lucide-react";
import { useParams } from "next/navigation";
import { fmtDate, fmtDateTime } from "@/lib/format";
import { useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import type { ApplicationDetail } from "@/lib/types";
import { ApplicantProfile } from "@/components/applicant";
import { Page } from "@/components/shell";
import { CompanyLogo, ErrorNote, ICON, InternshipMeta, Skeleton, StatusChip, StatusTracker, Tip } from "@/components/ui";

export default function ManageApplication() {
  const { t, locale } = useI18n();
  const { id } = useParams<{ id: string }>();
  const { data: a, error } = useApi<ApplicationDetail>(`/api/manage/applications/${id}`);
  return (
    <Page
      title={t("Application")}
      back={
        <Link className="ui-textbtn mb-1" href="/manage/applications">
          <ArrowLeft {...ICON} />
          <span>{t("Applications")}</span>
        </Link>
      }
    >
      {error && <ErrorNote message={error.message} />}
      {!a ? (
        <Skeleton height={320} />
      ) : (
        <div className="ui-split">
          <div className="flex flex-col gap-6">
            <section className="ui-card ui-pad flex flex-col gap-4">
              <div className="flex items-center gap-4 flex-wrap">
                <CompanyLogo company={a.internship.company} />
                <div className="min-w-0 flex-1">
                  <Link className="ui-heading-s hover:underline" href={`/internships/${a.internship.id}`}>
                    {a.internship.title}
                  </Link>
                  <div className="ui-muted">
                    <Link className="hover:underline" href={`/manage/companies/${a.internship.company.id}`}>
                      {a.internship.company.name}
                    </Link>
                  </div>
                </div>
                <StatusChip status={a.status} />
              </div>
              <InternshipMeta i={a.internship} />
              <div className="ui-muted">{t("Sent {date}", { date: fmtDate(a.createdAt, locale, true) })}</div>
            </section>
            <section className="ui-card ui-pad flex flex-col gap-4">
              <h2 className="ui-heading-m">{t("Progress")}</h2>
              <StatusTracker status={a.status} events={a.events} />
              {a.interviewAt && (
                <Tip info icon={Calendar}>
                  {t("Interview {date}", { date: fmtDateTime(a.interviewAt, locale) })}
                  {a.interviewLocation ? ` · ${a.interviewLocation}` : ""}
                </Tip>
              )}
              {a.decisionNote && <p className="ui-soft">{a.decisionNote}</p>}
            </section>
          </div>
          <div className="flex flex-col gap-4">
            <ApplicantProfile s={a.student} cvPath={`/api/manage/students/${a.student.id}/cv`} />
            <Link className="ui-link" href={`/manage/students/${a.student.id}`}>
              {t("See all applications from {name}", { name: a.student.fullName })}
            </Link>
          </div>
        </div>
      )}
    </Page>
  );
}
