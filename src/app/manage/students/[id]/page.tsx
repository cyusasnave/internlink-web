"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useParams } from "next/navigation";
import { fmtDate } from "@/lib/format";
import { useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import type { ApplicationSummary, StudentProfile } from "@/lib/types";
import { ApplicantProfile } from "@/components/applicant";
import { Page } from "@/components/shell";
import { CompanyLogo, ErrorNote, ICON, Skeleton, StatusChip } from "@/components/ui";

export default function ManageStudent() {
  const { t, locale } = useI18n();
  const { id } = useParams<{ id: string }>();
  const { data, error } = useApi<{ profile: StudentProfile; applications: ApplicationSummary[] }>(`/api/manage/students/${id}`);
  return (
    <Page
      title={data?.profile.fullName ?? t("Student")}
      back={
        <Link className="ui-textbtn mb-1" href="/manage/students">
          <ArrowLeft {...ICON} />
          <span>{t("Students")}</span>
        </Link>
      }
    >
      {error && <ErrorNote message={error.message} />}
      {!data ? (
        <Skeleton height={320} />
      ) : (
        <div className="ui-split">
          <ApplicantProfile s={data.profile} cvPath={`/api/manage/students/${id}/cv`} />
          <section className="flex flex-col gap-3">
            <h2 className="ui-heading-m">{t("Applications ({n})", { n: data.applications.length })}</h2>
            {data.applications.length === 0 && <p className="ui-muted">{t("No applications yet")}</p>}
            {data.applications.map((a) => (
              <Link key={a.id} href={`/manage/applications/${a.id}`} className="ui-row-card hover:shadow-raised flex-wrap">
                <CompanyLogo company={a.internship.company} size={40} />
                <div className="min-w-0 flex-1">
                  <div className="ui-medium">{a.internship.title}</div>
                  <div className="ui-muted">
                    {a.internship.company.name} · {fmtDate(a.updatedAt, locale)}
                  </div>
                </div>
                <StatusChip status={a.status} />
              </Link>
            ))}
          </section>
        </div>
      )}
    </Page>
  );
}
