"use client";

import Link from "next/link";
import { ArrowLeft, CheckCircle2, FileText, ListChecks, Search, Send, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { useToast } from "@/lib/toast";
import type { InternshipSummary, SendListResponse, StudentProfile } from "@/lib/types";
import { Page, setListCount } from "@/components/shell";
import { Button, Checkbox, CompanyLogo, DeadlineText, EmptyState, ErrorNote, Field, ICON, InternshipMeta, Skeleton, TextArea, TextButton, Tip } from "@/components/ui";

type Step = "list" | "review" | "sent";

export default function MyList() {
  const { t } = useI18n();
  const toast = useToast();
  const { data: items, setData: setItems, loading, error } = useApi<InternshipSummary[]>("/api/student/list");
  const { data: profile } = useApi<StudentProfile>("/api/student/profile");
  const [chosen, setChosen] = useState<Set<number>>(new Set());
  const [note, setNote] = useState("");
  const [step, setStep] = useState<Step>("list");
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<SendListResponse | null>(null);
  const [sendError, setSendError] = useState<string | null>(null);

  useEffect(() => {
    if (items) {
      setListCount(items.length);
      setChosen(new Set(items.filter((i) => i.acceptingApplications).map((i) => i.id)));
    }
  }, [items]);

  const chosenItems = useMemo(() => (items ?? []).filter((i) => chosen.has(i.id)), [items, chosen]);

  const remove = async (i: InternshipSummary) => {
    try {
      const list = await api.del<InternshipSummary[]>(`/api/student/list/${i.id}`);
      setItems(list);
      toast.show(t("Removed from My list."), {
        label: t("Undo"),
        onClick: async () => {
          const again = await api.post<InternshipSummary[]>(`/api/student/list/${i.id}`).catch(() => null);
          if (again) setItems(again);
        },
      });
    } catch (e) {
      toast.show(e instanceof ApiError ? e.message : t("Something went wrong. Try again."));
    }
  };

  const send = async () => {
    setSending(true);
    setSendError(null);
    try {
      const r = await api.post<SendListResponse>("/api/student/list/send", { internshipIds: [...chosen], coverNote: note });
      setResult(r);
      setStep("sent");
      const list = await api.get<InternshipSummary[]>("/api/student/list").catch(() => []);
      setListCount(list.length);
    } catch (e) {
      setSendError(e instanceof ApiError ? e.message : t("Something went wrong. Try again."));
    } finally {
      setSending(false);
    }
  };

  if (step === "sent" && result) {
    return (
      <Page title={t("My list")}>
        <div className="ui-card ui-pad-l flex flex-col items-center text-center gap-4">
          <CheckCircle2 {...ICON} style={{ width: 56, height: 56, color: "var(--green-600)" }} />
          <h2 className="ui-display-m">{result.sent === 1 ? t("1 application sent") : t("{n} applications sent", { n: result.sent })}</h2>
          <p className="ui-soft max-w-prose">{t("Companies can now see your profile and CV. You will get a notification when a status changes.")}</p>
          {result.skipped.length > 0 && (
            <Tip info>{t("Not sent, because they closed or you already applied: {list}", { list: result.skipped.join(", ") })}</Tip>
          )}
          <div className="flex gap-4 flex-wrap justify-center">
            <Button variant="primary" href="/student/applications" icon={Send}>
              {t("See my applications")}
            </Button>
            <Button href="/student/internships" icon={Search}>
              {t("Find more internships")}
            </Button>
          </div>
        </div>
      </Page>
    );
  }

  if (step === "review") {
    return (
      <Page title={t("Review and send")}>
        <TextButton icon={ArrowLeft} onClick={() => setStep("list")}>
          {t("Back to My list")}
        </TextButton>
        {sendError && <ErrorNote message={sendError} />}
        <div className="ui-split">
          <div className="flex flex-col gap-3">
            {chosenItems.map((i) => (
              <div key={i.id} className="ui-row-card flex-wrap">
                <CompanyLogo company={i.company} size={40} />
                <div className="min-w-0 flex-1">
                  <div className="ui-medium">{i.title}</div>
                  <div className="ui-muted">{i.company.name}</div>
                </div>
                <DeadlineText deadline={i.deadline} />
              </div>
            ))}
          </div>
          <aside className="ui-card ui-pad flex flex-col gap-4 ui-sticky">
            <div className="ui-heading-s">{t("What companies receive")}</div>
            <div className="ui-file">
              <FileText {...ICON} />
              <div className="min-w-0">
                <div className="ui-medium truncate">{profile?.cvName ?? t("Your CV")}</div>
                <div className="ui-muted">{t("Your profile and CV are attached automatically.")}</div>
              </div>
            </div>
            {note.trim() && <p className="ui-soft whitespace-pre-line">“{note.trim()}”</p>}
            <Button variant="primary" block icon={Send} loading={sending} onClick={send}>
              {chosenItems.length === 1 ? t("Send 1 application") : t("Send {n} applications", { n: chosenItems.length })}
            </Button>
          </aside>
        </div>
      </Page>
    );
  }

  const ready = profile?.readyToApply ?? true;

  return (
    <Page title={t("My list")}>
      {error && <ErrorNote message={error.message} />}
      {loading && !items ? (
        <Skeleton height={240} />
      ) : !items || items.length === 0 ? (
        <EmptyState
          icon={ListChecks}
          title={t("My list is empty")}
          text={t("Add internships you like, then send them all at once.")}
          action={
            <Button variant="primary" href="/student/internships" icon={Search}>
              {t("Find internships")}
            </Button>
          }
        />
      ) : (
        <>
          {!ready && (
            <Tip
              action={
                <Link className="ui-link" href="/student/profile">
                  {t("Finish my profile")}
                </Link>
              }
            >
              {t("Finish your profile and add your CV before you send applications.")}
            </Tip>
          )}
          <div className="flex flex-col gap-3">
            {items.map((i) => (
              <div key={i.id} className="ui-row-card flex-wrap">
                <Checkbox
                  checked={chosen.has(i.id)}
                  onChange={(on) =>
                    setChosen((s) => {
                      const n = new Set(s);
                      if (on) n.add(i.id);
                      else n.delete(i.id);
                      return n;
                    })
                  }
                >
                  <span className="sr-only">{t("Include {title}", { title: i.title })}</span>
                </Checkbox>
                <CompanyLogo company={i.company} size={40} />
                <div className="min-w-0 flex-1 flex flex-col gap-1">
                  <Link className="ui-medium hover:underline" href={`/student/internships/${i.id}`}>
                    {i.title}
                  </Link>
                  <div className="ui-muted">{i.company.name}</div>
                  <InternshipMeta i={i} />
                  {!i.acceptingApplications && <span className="ui-red">{t("This internship is no longer taking applications.")}</span>}
                </div>
                <DeadlineText deadline={i.deadline} />
                <TextButton danger icon={Trash2} onClick={() => remove(i)}>
                  {t("Remove")}
                </TextButton>
              </div>
            ))}
          </div>
          <Field label={t("A short note to every company (optional)")} htmlFor="note" help={t("{n} of 2000 characters", { n: note.length })}>
            <TextArea id="note" value={note} maxLength={2000} onChange={(e) => setNote(e.target.value)} placeholder={t("For example: I am available from January and can work on site.")} />
          </Field>
          <div className="ui-cartbar">
            <span>{chosen.size === 1 ? t("1 internship chosen") : t("{n} internships chosen", { n: chosen.size })}</span>
            <Button variant="ondark" small disabled={chosen.size === 0 || !ready} onClick={() => setStep("review")}>
              {t("Review and send")}
            </Button>
          </div>
        </>
      )}
    </Page>
  );
}
