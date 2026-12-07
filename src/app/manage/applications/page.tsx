"use client";

import { Send } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { qs } from "@/lib/api";
import { fmtDate } from "@/lib/format";
import { useApi, useDebounced } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import type { ApplicationStatus, ApplicationSummary, Page as PageT } from "@/lib/types";
import { Pager, SearchBox } from "@/components/manage";
import { Page } from "@/components/shell";
import { Avatar, EmptyState, ErrorNote, Select, Skeleton, StatusChip, statusLabel } from "@/components/ui";

const STATUSES: ApplicationStatus[] = ["SUBMITTED", "UNDER_REVIEW", "INTERVIEW", "ACCEPTED", "DECLINED", "WITHDRAWN"];

function Applications() {
  const { t, locale } = useI18n();
  const router = useRouter();
  const params = useSearchParams();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState(params.get("status") ?? "");
  const [page, setPage] = useState(0);
  const query = useDebounced(q);
  useEffect(() => setPage(0), [query, status]);
  const { data, error, loading } = useApi<PageT<ApplicationSummary>>(`/api/manage/applications${qs({ q: query, status, page })}`);

  return (
    <>
      <div className="grid gap-3 md:grid-cols-[2fr_1fr]">
        <SearchBox label={t("Search by student, internship or company")} value={q} onChange={setQ} />
        <Select aria-label={t("Status")} value={status} onChange={(e) => setStatus(e.target.value)} placeholder={t("Any status")} options={STATUSES.map((s) => ({ value: s, label: t(statusLabel(s)) }))} />
      </div>
      {error && <ErrorNote message={error.message} />}
      {loading && !data ? (
        <Skeleton height={240} />
      ) : !data || data.content.length === 0 ? (
        <EmptyState icon={Send} title={t("No applications here")} />
      ) : (
        <div className="ui-card ui-tablewrap">
          <table className="ui-table">
            <thead>
              <tr>
                <th scope="col">{t("Student")}</th>
                <th scope="col">{t("Internship")}</th>
                <th scope="col">{t("Company")}</th>
                <th scope="col">{t("Updated")}</th>
                <th scope="col">{t("Status")}</th>
              </tr>
            </thead>
            <tbody>
              {data.content.map((a) => (
                <tr key={a.id} className="cursor-pointer" onClick={() => router.push(`/manage/applications/${a.id}`)}>
                  <td>
                    <span className="ui-cellperson">
                      <Avatar name={a.student?.fullName ?? "?"} />
                      {a.student?.fullName}
                    </span>
                  </td>
                  <td>{a.internship.title}</td>
                  <td>{a.internship.company.name}</td>
                  <td className="whitespace-nowrap ui-muted">{fmtDate(a.updatedAt, locale)}</td>
                  <td>
                    <StatusChip status={a.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pager page={data} onPage={setPage} />
    </>
  );
}

export default function ManageApplications() {
  const { t } = useI18n();
  return (
    <Page title={t("Applications")}>
      <Suspense fallback={<Skeleton height={240} />}>
        <Applications />
      </Suspense>
    </Page>
  );
}
