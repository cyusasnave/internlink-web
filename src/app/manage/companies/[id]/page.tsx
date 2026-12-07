"use client";

import Link from "next/link";
import { ArrowLeft, CheckCircle2, Globe, Mail, MapPin, Phone, XCircle } from "lucide-react";
import { useParams } from "next/navigation";
import { useState } from "react";
import { api, ApiError } from "@/lib/api";
import { fmtDate } from "@/lib/format";
import { useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { useToast } from "@/lib/toast";
import type { CompanyProfile, InternshipSummary } from "@/lib/types";
import { VerificationChip } from "@/components/manage";
import { Page } from "@/components/shell";
import { Button, CompanyLogo, ErrorNote, Field, ICON, Skeleton, TextArea } from "@/components/ui";

interface Detail {
  profile: CompanyProfile;
  internships: InternshipSummary[];
}

export default function ManageCompany() {
  const { t, locale } = useI18n();
  const toast = useToast();
  const { id } = useParams<{ id: string }>();
  const { data, setData, error } = useApi<Detail>(`/api/manage/companies/${id}`);
  const [rejecting, setRejecting] = useState(false);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const act = async (approve: boolean) => {
    setBusy(true);
    setFormError(null);
    try {
      const p = await api.post<CompanyProfile>(`/api/manage/companies/${id}/${approve ? "verify" : "reject"}`, { note });
      setData((d) => (d ? { ...d, profile: p } : d));
      setRejecting(false);
      setNote("");
      toast.show(approve ? t("{company} is verified. They have been told.", { company: p.name }) : t("{company} was told why it is not verified.", { company: p.name }));
    } catch (e) {
      setFormError(e instanceof ApiError ? e.message : t("Something went wrong. Try again."));
    } finally {
      setBusy(false);
    }
  };

  const p = data?.profile;
  return (
    <Page
      title={p?.name ?? t("Company")}
      back={
        <Link className="ui-textbtn mb-1" href="/manage/companies">
          <ArrowLeft {...ICON} />
          <span>{t("Companies")}</span>
        </Link>
      }
    >
      {error && <ErrorNote message={error.message} />}
      {!p || !data ? (
        <Skeleton height={320} />
      ) : (
        <div className="ui-split">
          <div className="flex flex-col gap-6">
            <section className="ui-card ui-pad flex flex-col gap-4">
              <div className="ui-idrow flex items-center gap-4 flex-wrap">
                <CompanyLogo company={p} size={72} />
                <div className="flex-1 min-w-0">
                  <h2 className="ui-heading-m">{p.name}</h2>
                  <div className="ui-muted">
                    {p.industry ? t(p.industry) : t("Industry not set")} · {t("Registered {date}", { date: fmtDate(p.createdAt, locale, true) })}
                  </div>
                </div>
                <VerificationChip status={p.verificationStatus} />
              </div>
              {p.description ? <p className="ui-soft whitespace-pre-line">{p.description}</p> : <p className="ui-muted">{t("No description yet.")}</p>}
              <div className="ui-meta flex-col" style={{ gap: 10 }}>
                <span>
                  <Mail {...ICON} />
                  <span className="ui-meta-text">
                    {p.contactName} · <a className="ui-link" href={`mailto:${p.contactEmail}`}>{p.contactEmail}</a>
                  </span>
                </span>
                {p.phone && (
                  <span>
                    <Phone {...ICON} />
                    {p.phone}
                  </span>
                )}
                {(p.address || p.district) && (
                  <span>
                    <MapPin {...ICON} />
                    {[p.address, p.district].filter(Boolean).join(", ")}
                  </span>
                )}
                {p.website && (
                  <span>
                    <Globe {...ICON} />
                    <a className="ui-link" href={p.website} target="_blank" rel="noreferrer">
                      {p.website}
                    </a>
                  </span>
                )}
                <span>
                  {t("RDB registration number")}: {p.registrationNumber ?? "—"}
                </span>
              </div>
            </section>
            <section className="ui-card ui-tablewrap">
              <table className="ui-table">
                <thead>
                  <tr>
                    <th scope="col">{t("Internship")}</th>
                    <th scope="col">{t("Applicants")}</th>
                    <th scope="col">{t("Deadline")}</th>
                    <th scope="col">{t("Status")}</th>
                  </tr>
                </thead>
                <tbody>
                  {data.internships.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="ui-muted">
                        {t("No internships yet")}
                      </td>
                    </tr>
                  ) : (
                    data.internships.map((i) => (
                      <tr key={i.id}>
                        <td>
                          <Link className="hover:underline" href={`/internships/${i.id}`}>
                            {i.title}
                          </Link>
                        </td>
                        <td>{i.applicantCount ?? 0}</td>
                        <td className="whitespace-nowrap">{fmtDate(i.deadline, locale, true)}</td>
                        <td>{i.acceptingApplications ? t("Open") : t("Closed")}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </section>
          </div>
          <aside className="ui-sticky ui-card ui-pad flex flex-col gap-4">
            <h2 className="ui-heading-s">{t("Verification")}</h2>
            {p.verificationNote && <p className="ui-soft">{p.verificationNote}</p>}
            {formError && <ErrorNote message={formError} />}
            {!rejecting ? (
              <>
                {p.verificationStatus !== "VERIFIED" && (
                  <Button variant="primary" icon={CheckCircle2} block loading={busy} onClick={() => act(true)}>
                    {t("Verify company")}
                  </Button>
                )}
                {p.verificationStatus !== "REJECTED" && (
                  <Button variant="danger" icon={XCircle} block onClick={() => setRejecting(true)}>
                    {p.verificationStatus === "VERIFIED" ? t("Remove verification") : t("Do not verify")}
                  </Button>
                )}
              </>
            ) : (
              <div className="flex flex-col gap-3">
                <Field required label={t("Tell the company why")} htmlFor="note" help={t("They see this and can fix it.")}>
                  <TextArea id="note" value={note} maxLength={500} onChange={(e) => setNote(e.target.value)} />
                </Field>
                <div className="flex gap-2 flex-wrap">
                  <Button variant="danger" loading={busy} disabled={!note.trim()} onClick={() => act(false)}>
                    {t("Send")}
                  </Button>
                  <Button onClick={() => setRejecting(false)}>{t("Cancel")}</Button>
                </div>
              </div>
            )}
          </aside>
        </div>
      )}
    </Page>
  );
}
