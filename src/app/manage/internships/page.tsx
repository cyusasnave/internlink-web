"use client";

import Link from "next/link";
import { Briefcase } from "lucide-react";
import { useEffect, useState } from "react";
import { api, ApiError, qs } from "@/lib/api";
import { fmtDate } from "@/lib/format";
import { useApi, useDebounced } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { useToast } from "@/lib/toast";
import type { InternshipSummary, Page as PageT } from "@/lib/types";
import { Pager, SearchBox } from "@/components/manage";
import { Page } from "@/components/shell";
import { EmptyState, ErrorNote, Seg, Skeleton, TextButton } from "@/components/ui";

export default function ManageInternships() {
  const { t, locale } = useI18n();
  const toast = useToast();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<"" | "OPEN" | "CLOSED">("");
  const [page, setPage] = useState(0);
  const query = useDebounced(q);
  useEffect(() => setPage(0), [query, status]);
  const { data, error, loading, reload } = useApi<PageT<InternshipSummary>>(`/api/manage/internships${qs({ q: query, status, page })}`);
  const [confirm, setConfirm] = useState<number | null>(null);

  const close = async (id: number) => {
    try {
      await api.post(`/api/manage/internships/${id}/close`);
      setConfirm(null);
      toast.show(t("Internship closed. Students can no longer apply."));
      void reload();
    } catch (e) {
      toast.show(e instanceof ApiError ? e.message : t("Something went wrong. Try again."));
    }
  };

  return (
    <Page title={t("Internships")}>
      <div className="flex gap-4 flex-wrap items-center">
        <Seg
          label={t("Show")}
          value={status}
          onChange={setStatus}
          options={[
            { value: "", label: t("All") },
            { value: "OPEN", label: t("Open") },
            { value: "CLOSED", label: t("Closed") },
          ]}
        />
        <div className="flex-1 min-w-[240px]">
          <SearchBox label={t("Search by title or company")} value={q} onChange={setQ} />
        </div>
      </div>
      {error && <ErrorNote message={error.message} />}
      {loading && !data ? (
        <Skeleton height={240} />
      ) : !data || data.content.length === 0 ? (
        <EmptyState icon={Briefcase} title={t("No internships here")} />
      ) : (
        <div className="ui-card ui-tablewrap">
          <table className="ui-table">
            <thead>
              <tr>
                <th scope="col">{t("Internship")}</th>
                <th scope="col">{t("Company")}</th>
                <th scope="col">{t("Applicants")}</th>
                <th scope="col">{t("Deadline")}</th>
                <th scope="col">{t("Status")}</th>
                <th scope="col">
                  <span className="sr-only">{t("Actions")}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {data.content.map((i) => (
                <tr key={i.id}>
                  <td>
                    <Link className="hover:underline ui-medium" href={`/internships/${i.id}`}>
                      {i.title}
                    </Link>
                  </td>
                  <td>
                    <Link className="hover:underline" href={`/manage/companies/${i.company.id}`}>
                      {i.company.name}
                    </Link>
                  </td>
                  <td>{i.applicantCount ?? 0}</td>
                  <td className="whitespace-nowrap">{fmtDate(i.deadline, locale, true)}</td>
                  <td>{i.acceptingApplications ? t("Open") : t("Closed")}</td>
                  <td className="whitespace-nowrap">
                    {i.status === "OPEN" &&
                      (confirm === i.id ? (
                        <span className="flex gap-3">
                          <TextButton danger onClick={() => close(i.id)}>
                            {t("Close it")}
                          </TextButton>
                          <TextButton onClick={() => setConfirm(null)}>{t("Keep open")}</TextButton>
                        </span>
                      ) : (
                        <TextButton danger onClick={() => setConfirm(i.id)}>
                          {t("Close")}
                        </TextButton>
                      ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pager page={data} onPage={setPage} />
    </Page>
  );
}
