"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { qs } from "@/lib/api";
import { fmtDate } from "@/lib/format";
import { useApi, useDebounced } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import type { CompanyProfile, Page as PageT, VerificationStatus } from "@/lib/types";
import { Pager, SearchBox, VerificationChip } from "@/components/manage";
import { Page } from "@/components/shell";
import { CompanyLogo, EmptyState, ErrorNote, Seg, Skeleton } from "@/components/ui";
import { Building2 } from "lucide-react";

type Filter = "ALL" | VerificationStatus;

function Companies() {
  const { t, locale } = useI18n();
  const router = useRouter();
  const params = useSearchParams();
  const [status, setStatus] = useState<Filter>((params.get("status") as Filter) || "ALL");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(0);
  const query = useDebounced(q);
  useEffect(() => setPage(0), [status, query]);
  const { data, error, loading } = useApi<PageT<CompanyProfile>>(`/api/manage/companies${qs({ status: status === "ALL" ? null : status, q: query, page })}`);

  return (
    <>
      <div className="flex gap-4 flex-wrap items-center">
        <Seg
          label={t("Show")}
          value={status}
          onChange={setStatus}
          options={[
            { value: "PENDING", label: t("Waiting") },
            { value: "VERIFIED", label: t("Verified") },
            { value: "REJECTED", label: t("Not verified") },
            { value: "ALL", label: t("All") },
          ]}
        />
        <div className="flex-1 min-w-[240px]">
          <SearchBox label={t("Search by name or email")} value={q} onChange={setQ} />
        </div>
      </div>
      {error && <ErrorNote message={error.message} />}
      {loading && !data ? (
        <Skeleton height={240} />
      ) : !data || data.content.length === 0 ? (
        <EmptyState icon={Building2} title={t("No companies here")} />
      ) : (
        <div className="ui-card ui-tablewrap">
          <table className="ui-table">
            <thead>
              <tr>
                <th scope="col">{t("Company")}</th>
                <th scope="col">{t("Contact")}</th>
                <th scope="col">{t("Industry")}</th>
                <th scope="col">{t("Internships")}</th>
                <th scope="col">{t("Registered")}</th>
                <th scope="col">{t("Status")}</th>
              </tr>
            </thead>
            <tbody>
              {data.content.map((c) => (
                <tr key={c.id} className="cursor-pointer" onClick={() => router.push(`/manage/companies/${c.id}`)}>
                  <td>
                    <span className="ui-cellperson">
                      <CompanyLogo company={c} size={40} />
                      {c.name}
                    </span>
                  </td>
                  <td>
                    <div>{c.contactName}</div>
                    <div className="ui-muted">{c.contactEmail}</div>
                  </td>
                  <td>{c.industry ? t(c.industry) : "—"}</td>
                  <td>{c.internshipCount}</td>
                  <td className="whitespace-nowrap ui-muted">{fmtDate(c.createdAt, locale, true)}</td>
                  <td>
                    <VerificationChip status={c.verificationStatus} />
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

export default function ManageCompanies() {
  const { t } = useI18n();
  return (
    <Page title={t("Companies")}>
      <Suspense fallback={<Skeleton height={240} />}>
        <Companies />
      </Suspense>
    </Page>
  );
}
