"use client";

import Link from "next/link";
import { ArrowLeft, Calendar, CheckCircle2, MessageSquare, Star, XCircle } from "lucide-react";
import { useParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { api, ApiError } from "@/lib/api";
import { fmtDate, fmtDateTime, toLocalInput } from "@/lib/format";
import { useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { useToast } from "@/lib/toast";
import type { ApplicationDetail, ApplicationStatus, ApplicationSummary } from "@/lib/types";
import { ApplicantProfile } from "@/components/applicant";
import { Page } from "@/components/shell";
import { Button, cx, ErrorNote, Field, ICON, Input, Skeleton, StatusChip, StatusTracker, TextArea, Tip } from "@/components/ui";

type Panel = null | "interview" | "ACCEPTED" | "DECLINED";

export default function CompanyApplication() {
  const { t, locale } = useI18n();
  const toast = useToast();
  const { id } = useParams<{ id: string }>();
  const { data: a, setData, error, loading } = useApi<ApplicationDetail>(`/api/company/applications/${id}`);
  const [panel, setPanel] = useState<Panel>(null);
  const [when, setWhen] = useState("");
  const [where, setWhere] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const open = (p: Panel) => {
    setPanel(p);
    setFormError(null);
    setNote("");
    if (p === "interview" && a) {
      setWhen(toLocalInput(a.interviewAt));
      setWhere(a.interviewLocation ?? "");
      setNote(a.interviewNote ?? "");
    }
  };

  const decide = async (status: ApplicationStatus) => {
    setBusy(true);
    setFormError(null);
    try {
      setData(await api.post<ApplicationDetail>(`/api/company/applications/${id}/status`, { status, note }));
      setPanel(null);
      toast.show(status === "ACCEPTED" ? t("Accepted. The student has been told.") : status === "DECLINED" ? t("Declined. The student has been told.") : t("Saved"));
    } catch (e) {
      setFormError(e instanceof ApiError ? e.message : t("Something went wrong. Try again."));
    } finally {
      setBusy(false);
    }
  };

  const schedule = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!when) return setFormError(t("Pick a date and time."));
    const at = new Date(when);
    if (at.getTime() <= Date.now()) return setFormError(t("Pick a time in the future."));
    if (!where.trim()) return setFormError(t("Say where the interview happens."));
    setBusy(true);
    try {
      setData(await api.post<ApplicationDetail>(`/api/company/applications/${id}/interview`, { at: at.toISOString(), location: where, note }));
      setPanel(null);
      toast.show(t("Interview scheduled. The student has been told."));
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : t("Something went wrong. Try again."));
    } finally {
      setBusy(false);
    }
  };

  const star = async () => {
    if (!a) return;
    try {
      const s = await api.post<ApplicationSummary>(`/api/company/applications/${id}/shortlist`, { shortlisted: !a.shortlisted });
      setData({ ...a, shortlisted: s.shortlisted });
    } catch (e) {
      toast.show(e instanceof ApiError ? e.message : t("Something went wrong. Try again."));
    }
  };

  const final = a ? a.status === "ACCEPTED" || a.status === "DECLINED" || a.status === "WITHDRAWN" : true;

  return (
    <Page
      title={a ? a.student.fullName : t("Applicant")}
      back={
        <Link className="ui-textbtn mb-1" href={a ? `/company/internships/${a.internship.id}` : "/company/applications"}>
          <ArrowLeft {...ICON} />
          <span>{a ? a.internship.title : t("Applicants")}</span>
        </Link>
      }
    >
      {error && <ErrorNote message={error.message} />}
      {loading && !a ? (
        <Skeleton height={360} />
      ) : a ? (
        <div className="ui-split">
          <div className="flex flex-col gap-6">
            <ApplicantProfile s={a.student} cvPath={`/api/company/applications/${a.id}/cv`} />
            {a.coverNote && (
              <section className="ui-card ui-pad flex flex-col gap-2">
                <h2 className="ui-heading-s">{t("Note from the student")}</h2>
                <p className="ui-soft whitespace-pre-line">{a.coverNote}</p>
              </section>
            )}
            <section className="ui-card ui-pad flex flex-col gap-4">
              <h2 className="ui-heading-m">{t("Progress")}</h2>
              <StatusTracker status={a.status} events={a.events} />
            </section>
          </div>
          <aside className="ui-sticky flex flex-col gap-4">
            <div className="ui-card ui-pad flex flex-col gap-4">
              <div className="flex items-center justify-between gap-3">
                <StatusChip status={a.status} />
                <button type="button" className={cx("ui-star", a.shortlisted && "is-on")} aria-pressed={a.shortlisted} aria-label={a.shortlisted ? t("Shortlisted") : t("Add to shortlist")} onClick={star}>
                  <Star {...ICON} />
                </button>
              </div>
              <div className="ui-muted">{t("Applied {date}", { date: fmtDate(a.createdAt, locale, true) })}</div>
              {a.interviewAt && a.status === "INTERVIEW" && (
                <Tip info icon={Calendar}>
                  {t("Interview {date}", { date: fmtDateTime(a.interviewAt, locale) })}
                  {a.interviewLocation ? ` · ${a.interviewLocation}` : ""}
                </Tip>
              )}
              {a.status === "WITHDRAWN" && <Tip info>{t("The student withdrew this application.")}</Tip>}
              {formError && <ErrorNote message={formError} />}

              {!final && panel === null && (
                <div className="flex flex-col gap-2">
                  <Button variant="primary" icon={Calendar} block onClick={() => open("interview")}>
                    {a.status === "INTERVIEW" ? t("Change interview") : t("Schedule interview")}
                  </Button>
                  <Button icon={CheckCircle2} block onClick={() => open("ACCEPTED")}>
                    {t("Accept")}
                  </Button>
                  <Button variant="danger" icon={XCircle} block onClick={() => open("DECLINED")}>
                    {t("Decline")}
                  </Button>
                </div>
              )}

              {panel === "interview" && (
                <form onSubmit={schedule} className="flex flex-col gap-4" noValidate>
                  <Field label={t("Date and time")} htmlFor="when">
                    <Input id="when" type="datetime-local" value={when} min={toLocalInput(new Date().toISOString())} onChange={(e) => setWhen(e.target.value)} />
                  </Field>
                  <Field label={t("Where")} htmlFor="where" help={t("An address, or a video call link.")}>
                    <Input id="where" value={where} maxLength={255} onChange={(e) => setWhere(e.target.value)} />
                  </Field>
                  <Field label={t("Note for the student (optional)")} htmlFor="inote">
                    <TextArea id="inote" value={note} maxLength={2000} onChange={(e) => setNote(e.target.value)} />
                  </Field>
                  <div className="flex gap-2 flex-wrap">
                    <Button type="submit" variant="primary" loading={busy}>
                      {t("Send invitation")}
                    </Button>
                    <Button onClick={() => setPanel(null)}>{t("Cancel")}</Button>
                  </div>
                </form>
              )}

              {(panel === "ACCEPTED" || panel === "DECLINED") && (
                <div className="flex flex-col gap-4">
                  <p>
                    {panel === "ACCEPTED"
                      ? t("Accept {name} for {title}? They will get a notification and an email.", { name: a.student.fullName, title: a.internship.title })
                      : t("Decline {name}? They will get a notification and an email.", { name: a.student.fullName })}
                  </p>
                  <Field label={t("Message to the student (optional)")} htmlFor="dnote">
                    <TextArea id="dnote" value={note} maxLength={2000} onChange={(e) => setNote(e.target.value)} />
                  </Field>
                  <div className="flex gap-2 flex-wrap">
                    <Button variant={panel === "ACCEPTED" ? "primary" : "danger"} loading={busy} onClick={() => decide(panel)}>
                      {panel === "ACCEPTED" ? t("Accept") : t("Decline")}
                    </Button>
                    <Button onClick={() => setPanel(null)}>{t("Cancel")}</Button>
                  </div>
                </div>
              )}

              <Button icon={MessageSquare} block href={`/company/messages?thread=${a.id}`}>
                {t("Message {name}", { name: a.student.fullName })}
              </Button>
            </div>
          </aside>
        </div>
      ) : null}
    </Page>
  );
}
