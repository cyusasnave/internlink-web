"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Star, Users } from "lucide-react";
import { useState, type FormEvent } from "react";
import { api, ApiError } from "@/lib/api";
import { fmtDate } from "@/lib/format";
import { useApi, useMeta, useUnsavedWarning } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { useToast } from "@/lib/toast";
import type { ApplicationSummary, CompanyProfile, InternshipDetail, InternshipRequest, InternshipSummary, WorkMode } from "@/lib/types";
import { Avatar, Button, Chip, cx, EmptyState, ErrorNote, Field, ICON, Input, InternshipCard, RequiredNote, Select, StatusChip, TextArea, Toggle, workModeLabel } from "./ui";

/** Applicants with shortlist stars; rows open the application. */
export function ApplicantsTable({ rows, onChange, showInternship = true }: { rows: ApplicationSummary[]; onChange: (a: ApplicationSummary) => void; showInternship?: boolean }) {
  const { t, locale } = useI18n();
  const router = useRouter();
  const toast = useToast();
  if (rows.length === 0) {
    return <EmptyState icon={Users} title={t("No applicants here yet")} text={t("Applications appear here as soon as students send them.")} />;
  }
  const star = async (a: ApplicationSummary) => {
    try {
      onChange(await api.post<ApplicationSummary>(`/api/company/applications/${a.id}/shortlist`, { shortlisted: !a.shortlisted }));
    } catch (e) {
      toast.show(e instanceof ApiError ? e.message : t("Something went wrong. Try again."));
    }
  };
  return (
    <div className="ui-card ui-tablewrap">
      <table className="ui-table">
        <thead>
          <tr>
            <th scope="col">
              <span className="sr-only">{t("Shortlist")}</span>
            </th>
            <th scope="col">{t("Student")}</th>
            {showInternship && <th scope="col">{t("Internship")}</th>}
            <th scope="col" className="hidden xl:table-cell">{t("Department")}</th>
            <th scope="col" className="hidden 2xl:table-cell">{t("Skills")}</th>
            <th scope="col" className="hidden md:table-cell">{t("Applied")}</th>
            <th scope="col">{t("Status")}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((a) => (
            <tr key={a.id} className="cursor-pointer" onClick={() => router.push(`/company/applications/${a.id}`)}>
              <td style={{ width: 56 }}>
                <button
                  type="button"
                  className={cx("ui-star", a.shortlisted && "is-on")}
                  aria-pressed={a.shortlisted}
                  aria-label={a.shortlisted ? t("Shortlisted") : t("Add to shortlist")}
                  onClick={(e) => {
                    e.stopPropagation();
                    void star(a);
                  }}
                >
                  <Star {...ICON} />
                </button>
              </td>
              <td>
                <Link href={`/company/applications/${a.id}`} className="ui-cellperson hover:underline" onClick={(e) => e.stopPropagation()}>
                  <Avatar name={a.student?.fullName ?? "?"} />
                  {a.student?.fullName}
                </Link>
              </td>
              {showInternship && <td>{a.internship.title}</td>}
              <td className="hidden xl:table-cell">
                {a.student?.department ? t(a.student.department) : "—"}
                {a.student?.yearOfStudy ? `, ${t("Year {n}", { n: a.student.yearOfStudy })}` : ""}
              </td>
              <td className="ui-muted hidden 2xl:table-cell" style={{ maxWidth: 220 }}>
                <span className="line-clamp-1">{a.student?.skills.slice(0, 3).join(", ")}</span>
              </td>
              <td className="ui-muted whitespace-nowrap hidden md:table-cell">{fmtDate(a.createdAt, locale)}</td>
              <td>
                <StatusChip status={a.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const empty: InternshipRequest = {
  title: "",
  description: "",
  responsibilities: "",
  requirements: "",
  district: "",
  workMode: "ONSITE",
  durationMonths: 3,
  paid: false,
  stipendRwf: null,
  slots: 1,
  deadline: "",
  startDate: null,
  skills: [],
};

export function toRequest(d: InternshipDetail): InternshipRequest {
  const s = d.summary;
  return {
    title: s.title,
    description: d.description,
    responsibilities: d.responsibilities ?? "",
    requirements: d.requirements ?? "",
    district: s.district,
    workMode: s.workMode,
    durationMonths: s.durationMonths,
    paid: s.paid,
    stipendRwf: s.stipendRwf,
    slots: s.slots,
    deadline: s.deadline,
    startDate: d.startDate,
    skills: s.skills,
  };
}

/** Post or edit an internship. Pick lists instead of free text where possible. */
export function InternshipForm({ initial, id }: { initial?: InternshipRequest; id?: number }) {
  const { t } = useI18n();
  const meta = useMeta();
  const router = useRouter();
  const toast = useToast();
  const [f, setF] = useState<InternshipRequest>(initial ?? empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const set = <K extends keyof InternshipRequest>(k: K, v: InternshipRequest[K]) => setF((x) => ({ ...x, [k]: v }));
  const today = new Date().toISOString().slice(0, 10);
  const { data: company } = useApi<CompanyProfile>("/api/company/profile");
  const preview: InternshipSummary | null = company
    ? {
        id: id ?? 0,
        title: f.title.trim() || t("Internship title"),
        company: { id: company.id, name: company.name, verified: company.verificationStatus === "VERIFIED", verificationStatus: company.verificationStatus, logoUrl: company.logoUrl, district: company.district, industry: company.industry, website: company.website },
        district: f.district || t("District"),
        workMode: f.workMode,
        durationMonths: f.durationMonths,
        paid: f.paid,
        stipendRwf: f.paid ? f.stipendRwf : null,
        slots: f.slots,
        deadline: f.deadline || new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
        status: "OPEN",
        skills: f.skills,
        createdAt: new Date().toISOString(),
        acceptingApplications: true,
        inList: false,
        saved: false,
        applied: false,
        applicantCount: null,
        matchScore: null,
      }
    : null;
  useUnsavedWarning(!busy && JSON.stringify(f) !== JSON.stringify(initial ?? empty));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!f.title.trim()) errs.title = t("Enter a title.");
    if (!f.description.trim()) errs.description = t("Describe the internship.");
    if (!f.district) errs.district = t("Pick a district.");
    if (!f.deadline) errs.deadline = t("Pick a deadline.");
    else if (f.deadline < today) errs.deadline = t("The deadline cannot be in the past.");
    if (f.startDate && f.deadline && f.startDate < f.deadline) errs.startDate = t("The start date must come after the deadline.");
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    setError(null);
    try {
      const body = { ...f, stipendRwf: f.paid ? f.stipendRwf : null, startDate: f.startDate || null };
      const saved = id ? await api.put<InternshipDetail>(`/api/company/internships/${id}`, body) : await api.post<InternshipDetail>("/api/company/internships", body);
      toast.show(id ? t("Changes saved.") : t("Internship posted. Students can see it now."));
      router.push(`/company/internships/${saved.summary.id}`);
    } catch (err) {
      if (err instanceof ApiError) {
        setErrors(err.fieldErrors);
        setError(err.message);
      } else setError(t("Something went wrong. Try again."));
      setBusy(false);
    }
  };

  return (
    <div className="ui-split">
    <form onSubmit={submit} className="ui-card ui-pad-l flex flex-col gap-6 min-w-0" noValidate>
      <RequiredNote />
      {error && <ErrorNote message={error} />}
      <Field required label={t("Title")} htmlFor="title" error={errors.title} help={t("For example: Software Engineering Intern")}>
        <Input id="title" value={f.title} maxLength={160} onChange={(e) => set("title", e.target.value)} />
      </Field>
      <Field required label={t("About the internship")} htmlFor="description" error={errors.description}>
        <TextArea id="description" value={f.description} onChange={(e) => set("description", e.target.value)} />
      </Field>
      <div className="grid gap-5 md:grid-cols-2">
        <Field label={t("What the intern will do")} htmlFor="resp" help={t("One task per line.")}>
          <TextArea id="resp" value={f.responsibilities} onChange={(e) => set("responsibilities", e.target.value)} />
        </Field>
        <Field label={t("What you look for")} htmlFor="req" help={t("One point per line.")}>
          <TextArea id="req" value={f.requirements} onChange={(e) => set("requirements", e.target.value)} />
        </Field>
        <Field required label={t("District")} htmlFor="district" error={errors.district}>
          <Select id="district" value={f.district} onChange={(e) => set("district", e.target.value)} placeholder={t("Choose a district")} options={(meta?.districts ?? []).map((d) => ({ value: d, label: d }))} />
        </Field>
        <Field required label={t("Work mode")} htmlFor="mode">
          <Select id="mode" value={f.workMode} onChange={(e) => set("workMode", e.target.value as WorkMode)} options={(["ONSITE", "HYBRID", "REMOTE"] as const).map((m) => ({ value: m, label: t(workModeLabel(m)) }))} />
        </Field>
        <Field required label={t("Duration")} htmlFor="months" error={errors.durationMonths}>
          <Select id="months" value={String(f.durationMonths)} onChange={(e) => set("durationMonths", Number(e.target.value))} options={[1, 2, 3, 4, 5, 6, 9, 12].map((m) => ({ value: String(m), label: m === 1 ? t("1 month") : t("{n} months", { n: m }) }))} />
        </Field>
        <Field required label={t("Places")} htmlFor="slots" error={errors.slots}>
          <Input id="slots" type="number" min={1} max={100} value={f.slots} onChange={(e) => set("slots", Math.max(1, Number(e.target.value) || 1))} />
        </Field>
        <Field required label={t("Application deadline")} htmlFor="deadline" error={errors.deadline}>
          <Input id="deadline" type="date" min={today} value={f.deadline} onChange={(e) => set("deadline", e.target.value)} />
        </Field>
        <Field label={t("Start date")} htmlFor="start" error={errors.startDate}>
          <Input id="start" type="date" min={f.deadline || today} value={f.startDate ?? ""} onChange={(e) => set("startDate", e.target.value || null)} />
        </Field>
      </div>
      <div className="flex items-center gap-4 flex-wrap">
        <Toggle on={f.paid} onChange={(v) => set("paid", v)} label={t("Paid internship")} />
        <span className="ui-medium">{t("Paid internship")}</span>
        {f.paid && (
          <Field label={t("Monthly stipend in RWF")} htmlFor="stipend" className="min-w-[240px]">
            <Input id="stipend" type="number" min={0} step={1000} value={f.stipendRwf ?? ""} onChange={(e) => set("stipendRwf", e.target.value === "" ? null : Number(e.target.value))} />
          </Field>
        )}
      </div>
      <div className="flex flex-col gap-2">
        <span className="ui-label">{t("Skills you ask for")}</span>
        <div className="ui-chips">
          {(meta?.skills ?? []).map((s) => (
            <Chip key={s} selected={f.skills.includes(s)} onClick={() => set("skills", f.skills.includes(s) ? f.skills.filter((x) => x !== s) : f.skills.length >= 15 ? f.skills : [...f.skills, s])}>
              {s}
            </Chip>
          ))}
        </div>
        <span className="ui-muted">{t("{n} of 15 skills picked", { n: f.skills.length })}</span>
      </div>
      <div className="flex gap-3 flex-wrap">
        <Button type="submit" variant="primary" loading={busy}>
          {id ? t("Save changes") : t("Post internship")}
        </Button>
        <Button onClick={() => router.back()}>{t("Cancel")}</Button>
      </div>
    </form>
    <aside className="ui-sticky flex flex-col gap-4" aria-labelledby="preview-title">
      <h2 id="preview-title" className="ui-aside-title">
        {t("How students see it")}
      </h2>
      {preview && (
        <div inert aria-label={t("Preview")}>
          <InternshipCard internship={preview} href="#" />
        </div>
      )}
      <div className="ui-card ui-pad flex flex-col gap-3">
        <h3 className="ui-heading-s">{t("Tips for more applicants")}</h3>
        <ul className="ui-checks" style={{ gap: 10 }}>
          {[t("Use the job title students search for."), t("Put one task per line under What the intern will do."), t("Pick the skills you really need; students see how well they match."), t("Say if it is paid. Paid internships get more applications.")].map((tip) => (
            <li key={tip} className="ui-check" style={{ fontSize: 16, lineHeight: "24px" }}>
              <Check {...ICON} />
              {tip}
            </li>
          ))}
        </ul>
      </div>
    </aside>
    </div>
  );
}
