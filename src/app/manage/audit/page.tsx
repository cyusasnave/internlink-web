"use client";

import { ScrollText } from "lucide-react";
import { useState } from "react";
import { qs } from "@/lib/api";
import { fmtDateTime } from "@/lib/format";
import { useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import type { AuditRow, Page as PageT } from "@/lib/types";
import { AdminOnly, Pager } from "@/components/manage";
import { Page } from "@/components/shell";
import { EmptyState, ErrorNote, Skeleton } from "@/components/ui";

function humanAction(a: string) {
  const s = a.replace(/_/g, " ").toLowerCase();
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export default function ManageAudit() {
  const { t, locale } = useI18n();
  const [page, setPage] = useState(0);
  const { data, error, loading } = useApi<PageT<AuditRow>>(`/api/admin/audit${qs({ page })}`);
  return (
    <Page title={t("Audit log")}>
      <AdminOnly>
        <p className="ui-soft max-w-prose">{t("Who did what, newest first. Sign-ins are not listed.")}</p>
        {error && <ErrorNote message={error.message} />}
        {loading && !data ? (
          <Skeleton height={240} />
        ) : !data || data.content.length === 0 ? (
          <EmptyState icon={ScrollText} title={t("Nothing recorded yet")} />
        ) : (
          <div className="ui-card ui-tablewrap">
            <table className="ui-table">
              <thead>
                <tr>
                  <th scope="col">{t("When")}</th>
                  <th scope="col">{t("Who")}</th>
                  <th scope="col">{t("What")}</th>
                  <th scope="col">{t("Details")}</th>
                </tr>
              </thead>
              <tbody>
                {data.content.map((r) => (
                  <tr key={r.id}>
                    <td className="whitespace-nowrap ui-muted">{fmtDateTime(r.createdAt, locale)}</td>
                    <td>
                      <div>{r.actorName ?? t("System")}</div>
                      {r.actorEmail && <div className="ui-muted">{r.actorEmail}</div>}
                    </td>
                    <td>
                      {humanAction(r.action)}
                      {r.targetType ? <span className="ui-muted"> · {r.targetType.toLowerCase()} #{r.targetId}</span> : null}
                    </td>
                    <td className="ui-soft">{r.details ?? ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pager page={data} onPage={setPage} />
      </AdminOnly>
    </Page>
  );
}
