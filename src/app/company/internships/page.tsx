"use client";

import Link from "next/link";
import { Briefcase, Plus } from "lucide-react";
import { useState } from "react";
import { api, ApiError } from "@/lib/api";
import { fmtDate } from "@/lib/format";
import { useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { useToast } from "@/lib/toast";
import type { InternshipDetail, InternshipSummary } from "@/lib/types";
import { Page } from "@/components/shell";
import { Button, EmptyState, ErrorNote, Skeleton, TextButton } from "@/components/ui";

export default function CompanyInternships() {
  const { t, locale } = useI18n();
  const toast = useToast();
  const { data, setData, error, loading } = useApi<InternshipSummary[]>("/api/company/internships");
  const [busy, setBusy] = useState<number | null>(null);

  const setOpen = async (i: InternshipSummary, open: boolean) => {
    setBusy(i.id);
    try {
      const d = await api.post<InternshipDetail>(`/api/company/internships/${i.id}/${open ? "reopen" : "close"}`);
      setData((all) => all?.map((x) => (x.id === i.id ? d.summary : x)) ?? all);
      toast.show(open ? t("Internship reopened.") : t("Internship closed. Students can no longer apply."), {
        label: t("Undo"),
        onClick: async () => {
          const back = await api.post<InternshipDetail>(`/api/company/internships/${i.id}/${open ? "close" : "reopen"}`).catch(() => null);
          if (back) setData((all) => all?.map((x) => (x.id === i.id ? back.summary : x)) ?? all);
        },
      });
    } catch (e) {
      toast.show(e instanceof ApiError ? e.message : t("Something went wrong. Try again."));
    } finally {
      setBusy(null);
    }
  };

  return (
    <Page
      title={t("Internships")}
      actions={
        <Button variant="primary" icon={Plus} href="/company/internships/new">
          {t("Post an internship")}
        </Button>
      }
    >
      {error && <ErrorNote message={error.message} />}
      {loading && !data ? (
        <Skeleton height={240} />
      ) : !data || data.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title={t("No internships yet")}
          text={t("Post your first ICT internship. School of ICT students see it right away.")}
          action={
            <Button variant="primary" icon={Plus} href="/company/internships/new">
              {t("Post an internship")}
            </Button>
          }
        />
      ) : (
        <div className="ui-card ui-tablewrap">
          <table className="ui-table">
            <thead>
              <tr>
                <th scope="col">{t("Internship")}</th>
                <th scope="col">{t("Applicants")}</th>
                <th scope="col">{t("Deadline")}</th>
                <th scope="col">{t("Status")}</th>
                <th scope="col">
                  <span className="sr-only">{t("Actions")}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {data.map((i) => (
                <tr key={i.id}>
                  <td>
                    <Link className="ui-medium hover:underline" href={`/company/internships/${i.id}`}>
                      {i.title}
                    </Link>
                    <div className="ui-muted">{i.district}</div>
                  </td>
                  <td>{i.applicantCount ?? 0}</td>
                  <td className="whitespace-nowrap">{fmtDate(i.deadline, locale, true)}</td>
                  <td>
                    {i.acceptingApplications ? (
                      <span className="ui-status ui-status-accepted">{t("Open")}</span>
                    ) : (
                      <span className="ui-status ui-status-withdrawn">{t("Closed")}</span>
                    )}
                  </td>
                  <td>
                    <div className="flex gap-4 justify-end whitespace-nowrap">
                      <Link className="ui-textbtn" href={`/company/internships/${i.id}/edit`}>
                        <span>{t("Edit")}</span>
                      </Link>
                      {i.status === "OPEN" ? (
                        <TextButton danger disabled={busy === i.id} onClick={() => setOpen(i, false)}>
                          {t("Close")}
                        </TextButton>
                      ) : (
                        <TextButton disabled={busy === i.id} onClick={() => setOpen(i, true)}>
                          {t("Reopen")}
                        </TextButton>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Page>
  );
}
