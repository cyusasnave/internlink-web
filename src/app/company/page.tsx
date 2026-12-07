"use client";

import Link from "next/link";
import { ArrowRight, Clock, Megaphone, Plus, XCircle } from "lucide-react";
import { useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import type { ApplicationSummary, CompanyDashboard } from "@/lib/types";
import { ApplicantsTable } from "@/components/company";
import { Page } from "@/components/shell";
import { Button, ErrorNote, ICON, Skeleton, StatCard, Tip } from "@/components/ui";

export default function CompanyHome() {
  const { t } = useI18n();
  const { data, setData, error, loading } = useApi<CompanyDashboard>("/api/company/dashboard");
  const replace = (a: ApplicationSummary) => setData((d) => (d ? { ...d, recent: d.recent.map((x) => (x.id === a.id ? a : x)) } : d));
  const verified = data?.verificationStatus === "VERIFIED";

  return (
    <Page
      title={t("Home")}
      actions={
        verified ? (
          <Button variant="primary" icon={Plus} href="/company/internships/new">
            {t("Post an internship")}
          </Button>
        ) : undefined
      }
    >
      {error && <ErrorNote message={error.message} />}
      {loading && !data ? (
        <Skeleton height={320} />
      ) : data ? (
        <>
          <h2 className="ui-display-m">{data.companyName}</h2>
          {data.verificationStatus === "PENDING" && (
            <Tip info icon={Clock}>
              {t("The School of ICT internship office is checking {company}. You can post internships once it is verified. Complete your company profile to speed this up.", { company: data.companyName })}
            </Tip>
          )}
          {data.verificationStatus === "REJECTED" && (
            <Tip
              info
              icon={XCircle}
              action={
                <Link className="ui-link" href="/company/profile">
                  {t("Open company profile")}
                </Link>
              }
            >
              {t("The internship office could not verify {company}.", { company: data.companyName })} {data.verificationNote}
            </Tip>
          )}
          {data.announcements.map((a) => (
            <Tip key={a.id} info icon={Megaphone}>
              <span className="ui-medium">{a.title}</span>
              {a.body && <span className="ui-soft"> {a.body}</span>}
            </Tip>
          ))}
          <div className="ui-grid-4">
            <StatCard num={data.openInternships} label={t("Open internships")} href="/company/internships" />
            <StatCard num={data.newApplicants} label={t("New applicants")} href="/company/applications" />
            <StatCard num={data.upcomingInterviews} label={t("Upcoming interviews")} href="/company/applications" />
            <StatCard num={data.accepted} label={t("Accepted")} href="/company/applications" />
          </div>
          <section className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="ui-heading-m">{t("Latest applicants")}</h2>
              <Link className="ui-link" href="/company/applications">
                {t("See all")}
                <span className="ui-link-chev">
                  <ArrowRight {...ICON} />
                </span>
              </Link>
            </div>
            <ApplicantsTable rows={data.recent} onChange={replace} />
          </section>
        </>
      ) : null}
    </Page>
  );
}
