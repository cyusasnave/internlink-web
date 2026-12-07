"use client";

import { useState } from "react";
import { qs } from "@/lib/api";
import { useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import type { ApplicationStatus, ApplicationSummary, InternshipSummary } from "@/lib/types";
import { ApplicantsTable } from "@/components/company";
import { Page } from "@/components/shell";
import { ErrorNote, Select, Skeleton, statusLabel } from "@/components/ui";

export default function CompanyApplicants() {
  const { t } = useI18n();
  const [internshipId, setInternshipId] = useState("");
  const [status, setStatus] = useState("");
  const [shortlisted, setShortlisted] = useState("");
  const { data: internships } = useApi<InternshipSummary[]>("/api/company/internships");
  const { data, setData, error, loading } = useApi<ApplicationSummary[]>(`/api/company/applications${qs({ internshipId, status, shortlisted })}`);
  const replace = (a: ApplicationSummary) => setData((all) => all?.map((x) => (x.id === a.id ? a : x)) ?? all);
  const statuses: ApplicationStatus[] = ["SUBMITTED", "UNDER_REVIEW", "INTERVIEW", "ACCEPTED", "DECLINED", "WITHDRAWN"];

  return (
    <Page title={t("Applicants")}>
      <div className="grid gap-3 md:grid-cols-3">
        <Select aria-label={t("Internship")} value={internshipId} onChange={(e) => setInternshipId(e.target.value)} placeholder={t("All internships")} options={(internships ?? []).map((i) => ({ value: String(i.id), label: i.title }))} />
        <Select aria-label={t("Status")} value={status} onChange={(e) => setStatus(e.target.value)} placeholder={t("Any status")} options={statuses.map((s) => ({ value: s, label: t(statusLabel(s)) }))} />
        <Select
          aria-label={t("Shortlist")}
          value={shortlisted}
          onChange={(e) => setShortlisted(e.target.value)}
          placeholder={t("Everyone")}
          options={[
            { value: "true", label: t("Shortlisted only") },
            { value: "false", label: t("Not shortlisted") },
          ]}
        />
      </div>
      {error && <ErrorNote message={error.message} />}
      {loading && !data ? <Skeleton height={240} /> : <ApplicantsTable rows={data ?? []} onChange={replace} />}
    </Page>
  );
}
