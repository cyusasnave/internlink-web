"use client";

import Link from "next/link";
import { ArrowLeft, Calendar, MapPin, MessageSquare, Undo2 } from "lucide-react";
import { useParams } from "next/navigation";
import { useState } from "react";
import { api, ApiError } from "@/lib/api";
import { fmtDate, fmtDateTime } from "@/lib/format";
import { useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { useToast } from "@/lib/toast";
import type { ApplicationDetail } from "@/lib/types";
import { Page } from "@/components/shell";
import { Button, CompanyLogo, ErrorNote, ICON, InternshipMeta, Skeleton, StatusChip, StatusTracker, Tip } from "@/components/ui";

export default function StudentApplication() {
  const { t, locale } = useI18n();
  const toast = useToast();
  const { id } = useParams<{ id: string }>();
  const { data: a, setData, error, loading } = useApi<ApplicationDetail>(`/api/student/applications/${id}`);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  const undo = async () => {
    try {
      setData(await api.post<ApplicationDetail>(`/api/student/applications/${id}/undo-withdraw`));
    } catch (e) {
      toast.show(e instanceof ApiError ? e.message : t("Something went wrong. Try again."));
    }
  };

  const withdraw = async () => {
    setBusy(true);
    try {
      setData(await api.post<ApplicationDetail>(`/api/student/applications/${id}/withdraw`));
      setConfirming(false);
      toast.show(t("Application withdrawn."), { label: t("Undo"), onClick: undo });
    } catch (e) {
      toast.show(e instanceof ApiError ? e.message : t("Something went wrong. Try again."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Page
      title={t("Application")}
      back={
        <Link className="ui-textbtn mb-1" href="/student/applications">
          <ArrowLeft {...ICON} />
          <span>{t("My applications")}</span>
        </Link>
      }
    >
      {error && <ErrorNote message={error.message} />}
      {loading && !a ? (
        <Skeleton height={320} />
      ) : a ? (
        <div className="ui-split">
          <div className="flex flex-col gap-6">
            <section className="ui-card ui-pad flex flex-col gap-4">
              <div className="flex items-center gap-4 flex-wrap">
                <CompanyLogo company={a.internship.company} />
                <div className="min-w-0 flex-1">
                  <Link href={`/student/internships/${a.internship.id}`} className="ui-heading-s hover:underline">
                    {a.internship.title}
                  </Link>
                  <div className="ui-muted">{a.internship.company.name}</div>
                </div>
                <StatusChip status={a.status} />
              </div>
              <InternshipMeta i={a.internship} />
            </section>
            <section className="ui-card ui-pad flex flex-col gap-4">
              <h2 className="ui-heading-m">{t("Progress")}</h2>
              <StatusTracker status={a.status} events={a.events} />
            </section>
            {a.status === "INTERVIEW" && a.interviewAt && (
              <section className="ui-card ui-pad flex flex-col gap-3" style={{ background: "var(--charcoal-900)", color: "var(--white)" }}>
                <h2 className="ui-heading-m">{t("Your interview")}</h2>
                <div className="flex flex-col gap-2">
                  <span className="flex items-center gap-2">
                    <Calendar {...ICON} style={{ width: 20, height: 20 }} />
                    {fmtDateTime(a.interviewAt, locale)}
                  </span>
                  {a.interviewLocation && (
                    <span className="flex items-center gap-2">
                      <MapPin {...ICON} style={{ width: 20, height: 20 }} />
                      {a.interviewLocation}
                    </span>
                  )}
                  {a.interviewNote && <p style={{ color: "var(--grey-300)" }}>{a.interviewNote}</p>}
                </div>
              </section>
            )}
            {a.status === "ACCEPTED" && <Tip>{a.decisionNote ? a.decisionNote : t("Congratulations. The company will contact you about the next steps.")}</Tip>}
            {a.status === "DECLINED" && a.decisionNote && <Tip info>{a.decisionNote}</Tip>}
            {a.coverNote && (
              <section className="ui-card ui-pad flex flex-col gap-2">
                <h2 className="ui-heading-s">{t("Your note")}</h2>
                <p className="ui-soft whitespace-pre-line">{a.coverNote}</p>
              </section>
            )}
          </div>
          <aside className="ui-sticky flex flex-col gap-4">
            <div className="ui-card ui-pad flex flex-col gap-4">
              <div className="ui-muted">{t("Sent {date}", { date: fmtDate(a.createdAt, locale, true) })}</div>
              <Button icon={MessageSquare} block href={`/student/messages?thread=${a.id}`}>
                {t("Message {company}", { company: a.internship.company.name })}
              </Button>
              {a.canUndoWithdraw && (
                <Button icon={Undo2} block onClick={undo}>
                  {t("Undo withdrawal")}
                </Button>
              )}
              {a.canWithdraw && !confirming && (
                <Button variant="danger" block onClick={() => setConfirming(true)}>
                  {t("Withdraw")}
                </Button>
              )}
              {confirming && (
                <div className="flex flex-col gap-3" role="group" aria-label={t("Confirm withdrawal")}>
                  <p>{t("Withdraw this application? {company} will be told.", { company: a.internship.company.name })}</p>
                  <div className="flex gap-2 flex-wrap">
                    <Button variant="danger" small loading={busy} onClick={withdraw}>
                      {t("Withdraw")}
                    </Button>
                    <Button small onClick={() => setConfirming(false)}>
                      {t("Keep it")}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>
      ) : null}
    </Page>
  );
}
