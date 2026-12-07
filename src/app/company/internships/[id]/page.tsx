"use client";

import Link from "next/link";
import { ArrowLeft, Pencil } from "lucide-react";
import { useParams } from "next/navigation";
import { useState } from "react";
import { useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import type { ApplicationStatus, ApplicationSummary, InternshipDetail } from "@/lib/types";
import { ApplicantsTable } from "@/components/company";
import { Page } from "@/components/shell";
import { Button, DeadlineText, ErrorNote, ICON, InternshipMeta, Seg, Skeleton, StaticChip } from "@/components/ui";

type Filter = "all" | "shortlisted" | ApplicationStatus;

export default function CompanyInternship() {
  const { t } = useI18n();
  const { id } = useParams<{ id: string }>();
  const { data: detail, error } = useApi<InternshipDetail>(`/api/company/internships/${id}`);
  const { data: apps, setData } = useApi<ApplicationSummary[]>(`/api/company/applications?internshipId=${id}`);
  const [filter, setFilter] = useState<Filter>("all");
  const rows = (apps ?? []).filter((a) => (filter === "all" ? true : filter === "shortlisted" ? a.shortlisted : a.status === filter));
  const replace = (a: ApplicationSummary) => setData((all) => all?.map((x) => (x.id === a.id ? a : x)) ?? all);

  return (
    <Page
      title={detail?.summary.title ?? t("Internship")}
      back={
        <Link className="ui-textbtn mb-1" href="/company/internships">
          <ArrowLeft {...ICON} />
          <span>{t("Internships")}</span>
        </Link>
      }
      actions={
        <Button icon={Pencil} href={`/company/internships/${id}/edit`}>
          {t("Edit")}
        </Button>
      }
    >
      {error && <ErrorNote message={error.message} />}
      {!detail ? (
        <Skeleton height={160} />
      ) : (
        <section className="ui-card ui-pad flex flex-col gap-3">
          <InternshipMeta i={detail.summary} />
          <DeadlineText deadline={detail.summary.deadline} />
          <div className="ui-chips">
            {detail.summary.skills.map((s) => (
              <StaticChip key={s}>{s}</StaticChip>
            ))}
          </div>
          <Link className="ui-link" href={`/internships/${id}`}>
            {t("See it as students do")}
          </Link>
        </section>
      )}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <h2 className="ui-heading-m">{t("Applicants ({n})", { n: apps?.length ?? 0 })}</h2>
        <Seg
          label={t("Show")}
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: t("All") },
            { value: "shortlisted", label: t("Shortlisted") },
            { value: "SUBMITTED", label: t("New") },
            { value: "INTERVIEW", label: t("Interview") },
            { value: "ACCEPTED", label: t("Accepted") },
          ]}
        />
      </div>
      {!apps ? <Skeleton height={200} /> : <ApplicantsTable rows={rows} onChange={replace} showInternship={false} />}
    </Page>
  );
}
