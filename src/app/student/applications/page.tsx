"use client";

import Link from "next/link";
import { Send } from "lucide-react";
import { useState } from "react";
import { fmtDate, fmtDateTime } from "@/lib/format";
import { useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import type { ApplicationStatus, ApplicationSummary } from "@/lib/types";
import { Page } from "@/components/shell";
import { Button, CompanyLogo, EmptyState, ErrorNote, Seg, Skeleton, StatusChip } from "@/components/ui";

type Filter = "all" | "active" | "INTERVIEW" | "ACCEPTED" | "closed";
const ACTIVE: ApplicationStatus[] = ["SUBMITTED", "UNDER_REVIEW", "INTERVIEW"];

function matches(status: ApplicationStatus, f: Filter) {
  return f === "all" ? true : f === "active" ? ACTIVE.includes(status) : f === "closed" ? status === "DECLINED" || status === "WITHDRAWN" : status === f;
}

export default function StudentApplications() {
  const { t, locale } = useI18n();
  const { data, loading, error } = useApi<ApplicationSummary[]>("/api/student/applications");
  const [filter, setFilter] = useState<Filter>("all");

  const shown = (data ?? []).filter((a) => matches(a.status, filter));

  return (
    <Page title={t("My applications")}>
      <Seg
        label={t("Show")}
        value={filter}
        onChange={setFilter}
        options={(
          [
            { value: "all", label: t("All") },
            { value: "active", label: t("In progress") },
            { value: "INTERVIEW", label: t("Interview") },
            { value: "ACCEPTED", label: t("Accepted") },
            { value: "closed", label: t("Closed") },
          ] as { value: Filter; label: string }[]
        ).map((o) => ({ ...o, count: data ? data.filter((a) => matches(a.status, o.value)).length : undefined }))}
      />
      {error && <ErrorNote message={error.message} />}
      {loading && !data ? (
        <Skeleton height={240} />
      ) : shown.length === 0 ? (
        <EmptyState
          icon={Send}
          title={filter === "all" ? t("No applications yet") : t("Nothing here")}
          text={filter === "all" ? t("Add internships to My list, then send them together.") : undefined}
          action={
            filter === "all" ? (
              <Button variant="primary" href="/student/internships">
                {t("Find internships")}
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="flex flex-col gap-3">
          {shown.map((a) => (
            <Link key={a.id} href={`/student/applications/${a.id}`} className="ui-row-card hover:shadow-raised flex-wrap">
              <CompanyLogo company={a.internship.company} size={40} />
              <div className="min-w-0 flex-1">
                <div className="ui-medium">{a.internship.title}</div>
                <div className="ui-muted">
                  {a.internship.company.name} · {t("Sent {date}", { date: fmtDate(a.createdAt, locale) })}
                </div>
                {a.status === "INTERVIEW" && a.interviewAt && <div className="ui-medium">{t("Interview {date}", { date: fmtDateTime(a.interviewAt, locale) })}</div>}
              </div>
              <StatusChip status={a.status} />
            </Link>
          ))}
        </div>
      )}
    </Page>
  );
}
