"use client";

import { Check, CheckCircle2, Circle, Eye, FileText, Loader2, MapPin, Plus, ShieldCheck, Trash2, Upload } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState, type DragEvent } from "react";
import { api, ApiError, openFile } from "@/lib/api";
import { fmtDate } from "@/lib/format";
import { useApi, useMeta } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { useToast } from "@/lib/toast";
import type { StudentProfile } from "@/lib/types";
import { Page } from "@/components/shell";
import { Avatar, Button, Chip, cx, ErrorNote, Field, ICON, Input, Select, Skeleton, StaticChip, Stepper, TextArea, TextButton, Tip } from "@/components/ui";

type Form = {
  fullName: string;
  phone: string;
  gender: string;
  dateOfBirth: string;
  district: string;
  department: string;
  yearOfStudy: string;
  bio: string;
  linkedinUrl: string;
  githubUrl: string;
};

function toForm(p: StudentProfile): Form {
  return {
    fullName: p.fullName,
    phone: p.phone ?? "",
    gender: p.gender ?? "",
    dateOfBirth: p.dateOfBirth ?? "",
    district: p.district ?? "",
    department: p.department ?? "",
    yearOfStudy: p.yearOfStudy ? String(p.yearOfStudy) : "",
    bio: p.bio ?? "",
    linkedinUrl: p.linkedinUrl ?? "",
    githubUrl: p.githubUrl ?? "",
  };
}

function ProfileEditor() {
  const { t, locale } = useI18n();
  const meta = useMeta();
  const toast = useToast();
  const welcome = useSearchParams().get("welcome") === "1";
  const { data: profile, setData: setProfile, error, loading } = useApi<StudentProfile>("/api/student/profile");
  const [form, setForm] = useState<Form | null>(null);
  const [step, setStep] = useState(0);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [saveError, setSaveError] = useState<string | null>(null);
  const [customSkill, setCustomSkill] = useState("");
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const dirty = useRef<Partial<Form>>({});
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (profile && !form) setForm(toForm(profile));
  }, [profile, form]);

  const flush = useCallback(async () => {
    const changes = dirty.current;
    if (!Object.keys(changes).length) return;
    dirty.current = {};
    setSaveState("saving");
    const body: Record<string, unknown> = { ...changes };
    if ("yearOfStudy" in changes) body.yearOfStudy = changes.yearOfStudy ? Number(changes.yearOfStudy) : null;
    if ("dateOfBirth" in changes && !changes.dateOfBirth) delete body.dateOfBirth;
    try {
      const p = await api.patch<StudentProfile>("/api/student/profile", body);
      setProfile(p);
      setFieldErrors({});
      setSaveError(null);
      setSaveState("saved");
    } catch (e) {
      setSaveState("error");
      if (e instanceof ApiError) {
        setFieldErrors(e.fieldErrors);
        setSaveError(e.message);
      }
    }
  }, [setProfile]);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
      void flush();
    },
    [flush],
  );

  const change = (k: keyof Form, v: string) => {
    setForm((f) => (f ? { ...f, [k]: v } : f));
    dirty.current[k] = v;
    setSaveState("saving");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => void flush(), 700);
  };

  const saveSkills = async (skills: string[]) => {
    setProfile((p) => (p ? { ...p, skills } : p));
    setSaveState("saving");
    try {
      setProfile(await api.put<StudentProfile>("/api/student/profile/skills", { skills }));
      setSaveState("saved");
    } catch (e) {
      setSaveState("error");
      toast.show(e instanceof ApiError ? e.message : t("Something went wrong. Try again."));
    }
  };

  const upload = async (file: File | undefined) => {
    if (!file) return;
    if (file.type && file.type !== "application/pdf") return toast.show(t("Upload your CV as a PDF."));
    if (file.size > 5 * 1024 * 1024) return toast.show(t("CVs can be up to 5 MB. Yours is {n} MB.", { n: (file.size / 1048576).toFixed(1) }));
    setUploading(true);
    try {
      setProfile(await api.upload<StudentProfile>("/api/student/profile/cv", file));
      setSaveState("saved");
    } catch (e) {
      toast.show(e instanceof ApiError ? e.message : t("Something went wrong. Try again."));
    } finally {
      setUploading(false);
    }
  };

  const removeCv = async () => {
    try {
      setProfile(await api.del<StudentProfile>("/api/student/profile/cv"));
      toast.show(t("CV removed. Upload a new one before you send applications."));
    } catch (e) {
      toast.show(e instanceof ApiError ? e.message : t("Something went wrong. Try again."));
    }
  };

  if (error) return <ErrorNote message={error.message} />;
  if (loading || !profile || !form) return <Skeleton height={420} />;

  const steps = [t("Personal"), t("Academic"), t("Skills"), t("CV")];
  const done = [
    !!(profile.phone && profile.gender && profile.dateOfBirth && profile.district),
    !!(profile.department && profile.yearOfStudy),
    profile.skills.length > 0,
    profile.hasCv,
  ];
  const skills = meta?.skills ?? [];
  const toggleSkill = (s: string) => saveSkills(profile.skills.includes(s) ? profile.skills.filter((x) => x !== s) : [...profile.skills, s]);
  const extraSkills = profile.skills.filter((s) => !skills.includes(s));

  const checklist = [
    { label: t("Phone"), done: !!profile.phone, needed: true, step: 0 },
    { label: t("Gender"), done: !!profile.gender, needed: false, step: 0 },
    { label: t("Date of birth"), done: !!profile.dateOfBirth, needed: false, step: 0 },
    { label: t("District you live in"), done: !!profile.district, needed: false, step: 0 },
    { label: t("Department"), done: !!profile.department, needed: true, step: 1 },
    { label: t("Year of study"), done: !!profile.yearOfStudy, needed: true, step: 1 },
    { label: t("About you"), done: !!profile.bio, needed: false, step: 1 },
    { label: t("Skills"), done: profile.skills.length > 0, needed: true, step: 2 },
    { label: t("CV"), done: profile.hasCv, needed: true, step: 3 },
  ];

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    void upload(e.dataTransfer.files?.[0]);
  };

  return (
    <div className="flex flex-col gap-6">
      {welcome && <Tip icon={CheckCircle2}>{t("Your account is ready. Fill in your profile once; it goes with every application.")}</Tip>}
      <div className="ui-split">
      <div className="flex flex-col gap-6 min-w-0">
      <div className="ui-card ui-pad flex flex-col gap-6">
        <Stepper steps={steps} current={step} done={done} />
        <div className="flex items-center gap-4">
          <div className="ui-bar flex-1" aria-hidden>
            <span style={{ width: `${profile.completion}%` }} />
          </div>
          <span className="ui-muted">{t("{n}% complete", { n: profile.completion })}</span>
        </div>
      </div>

      <section className="ui-card ui-pad-l flex flex-col gap-6" aria-labelledby="step-title">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <h2 id="step-title" className="ui-heading-m">
            {steps[step]}
          </h2>
          <span className={cx("ui-help", saveState === "error" && "ui-red")} aria-live="polite">
            {saveState === "saving" ? (
              <>
                <Loader2 {...ICON} className="animate-spin" />
                {t("Saving…")}
              </>
            ) : saveState === "saved" ? (
              <>
                <Check {...ICON} className="text-green-600" />
                {t("Saved")}
              </>
            ) : saveState === "error" ? (
              t("Not saved")
            ) : null}
          </span>
        </div>
        {saveError && Object.keys(fieldErrors).length === 0 && <ErrorNote message={saveError} />}

        {step === 0 && (
          <div className="grid gap-5 md:grid-cols-2">
            <Field label={t("Full name")} htmlFor="fullName" error={fieldErrors.fullName}>
              <Input id="fullName" value={form.fullName} onChange={(e) => change("fullName", e.target.value)} />
            </Field>
            <Field label={t("Student number")} htmlFor="sn" help={t("Contact the internship office to change it.")}>
              <Input id="sn" value={profile.studentNumber} disabled />
            </Field>
            <Field label={t("School")} htmlFor="school">
              <Input id="school" value={profile.school} disabled />
            </Field>
            <Field label={t("Phone")} htmlFor="phone" error={fieldErrors.phone} help={t("10 digits, like 0788 123 456.")}>
              <Input id="phone" type="tel" inputMode="tel" autoComplete="tel" value={form.phone} onChange={(e) => change("phone", e.target.value)} />
            </Field>
            <Field label={t("Gender")} htmlFor="gender">
              <Select
                id="gender"
                value={form.gender}
                onChange={(e) => change("gender", e.target.value)}
                placeholder={t("Choose")}
                options={[
                  { value: "Female", label: t("Female") },
                  { value: "Male", label: t("Male") },
                  { value: "Prefer not to say", label: t("Prefer not to say") },
                ]}
              />
            </Field>
            <Field label={t("Date of birth")} htmlFor="dob" error={fieldErrors.dateOfBirth}>
              <Input id="dob" type="date" value={form.dateOfBirth} max={new Date().toISOString().slice(0, 10)} onChange={(e) => change("dateOfBirth", e.target.value)} />
            </Field>
            <Field label={t("District you live in")} htmlFor="district" error={fieldErrors.district}>
              <Select id="district" value={form.district} onChange={(e) => change("district", e.target.value)} placeholder={t("Choose a district")} options={(meta?.districts ?? []).map((d) => ({ value: d, label: d }))} />
            </Field>
          </div>
        )}

        {step === 1 && (
          <div className="grid gap-5 md:grid-cols-2">
            <Field label={t("Department")} htmlFor="department" error={fieldErrors.department}>
              <Select id="department" value={form.department} onChange={(e) => change("department", e.target.value)} placeholder={t("Choose a department")} options={(meta?.departments ?? []).map((d) => ({ value: d, label: t(d) }))} />
            </Field>
            <Field label={t("Year of study")} htmlFor="year" error={fieldErrors.yearOfStudy}>
              <Select id="year" value={form.yearOfStudy} onChange={(e) => change("yearOfStudy", e.target.value)} placeholder={t("Choose a year")} options={[1, 2, 3, 4, 5].map((y) => ({ value: String(y), label: t("Year {n}", { n: y }) }))} />
            </Field>
            <Field className="md:col-span-2" label={t("About you")} htmlFor="bio" error={fieldErrors.bio} help={t("Two or three sentences companies read first. {n} of 2000 characters.", { n: form.bio.length })}>
              <TextArea id="bio" value={form.bio} maxLength={2000} onChange={(e) => change("bio", e.target.value)} />
            </Field>
            <Field label={t("LinkedIn (optional)")} htmlFor="linkedin">
              <Input id="linkedin" type="url" placeholder="https://linkedin.com/in/…" value={form.linkedinUrl} onChange={(e) => change("linkedinUrl", e.target.value)} />
            </Field>
            <Field label={t("GitHub (optional)")} htmlFor="github">
              <Input id="github" type="url" placeholder="https://github.com/…" value={form.githubUrl} onChange={(e) => change("githubUrl", e.target.value)} />
            </Field>
          </div>
        )}

        {step === 2 && (
          <div className="flex flex-col gap-4">
            <p className="ui-soft">{t("Pick the skills you can use today. Companies search by them.")}</p>
            <div className="ui-chips">
              {skills.map((s) => (
                <Chip key={s} selected={profile.skills.includes(s)} onClick={() => toggleSkill(s)}>
                  {s}
                </Chip>
              ))}
              {extraSkills.map((s) => (
                <Chip key={s} selected onClick={() => toggleSkill(s)}>
                  {s}
                </Chip>
              ))}
            </div>
            <form
              className="flex gap-2 items-end flex-wrap"
              onSubmit={(e) => {
                e.preventDefault();
                const s = customSkill.trim();
                if (s && !profile.skills.includes(s)) void saveSkills([...profile.skills, s]);
                setCustomSkill("");
              }}
            >
              <Field label={t("Another skill")} htmlFor="custom" className="flex-1 min-w-[220px]">
                <Input id="custom" value={customSkill} maxLength={60} onChange={(e) => setCustomSkill(e.target.value)} />
              </Field>
              <Button type="submit" icon={Plus} disabled={!customSkill.trim()}>
                {t("Add")}
              </Button>
            </form>
            <p className="ui-muted">{t("{n} of 20 skills picked", { n: profile.skills.length })}</p>
          </div>
        )}

        {step === 3 && (
          <div className="flex flex-col gap-4">
            {profile.hasCv && (
              <div className="ui-file flex-wrap">
                <FileText {...ICON} />
                <div className="min-w-0 flex-1">
                  <div className="ui-medium truncate">{profile.cvName}</div>
                  {profile.cvUploadedAt && <div className="ui-muted">{t("Uploaded {date}", { date: fmtDate(profile.cvUploadedAt, locale, true) })}</div>}
                </div>
                <TextButton icon={Eye} onClick={() => openFile("/api/student/profile/cv", profile.cvName ?? "CV.pdf").catch((e) => toast.show(e.message))}>
                  {t("View")}
                </TextButton>
                <TextButton danger icon={Trash2} onClick={removeCv}>
                  {t("Remove")}
                </TextButton>
              </div>
            )}
            <div
              className={cx("ui-upload", dragOver && "is-over")}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={onDrop}
            >
              {uploading ? <Loader2 {...ICON} className="animate-spin" /> : <Upload {...ICON} />}
              <div className="ui-medium">{profile.hasCv ? t("Drop a new PDF here to replace your CV") : t("Drop your CV here")}</div>
              <div className="ui-muted">{t("PDF, up to 5 MB")}</div>
              <Button small onClick={() => fileInput.current?.click()} loading={uploading}>
                {t("Choose a file")}
              </Button>
              <input ref={fileInput} type="file" accept="application/pdf,.pdf" className="sr-only" onChange={(e) => void upload(e.target.files?.[0])} aria-label={t("Choose a file")} />
            </div>
            {profile.readyToApply ? (
              <Tip icon={CheckCircle2}>{t("Your profile is ready. You can send applications.")}</Tip>
            ) : (
              <Tip info>{t("To send applications you need: phone, department, year, at least one skill and your CV.")}</Tip>
            )}
          </div>
        )}

        <div className="flex items-center justify-between gap-4 flex-wrap pt-2">
          <Button disabled={step === 0} onClick={() => setStep((s) => s - 1)}>
            {t("Back")}
          </Button>
          {step < 3 ? (
            <Button
              variant="primary"
              onClick={() => {
                void flush();
                setStep((s) => s + 1);
              }}
            >
              {t("Next: {step}", { step: steps[step + 1] })}
            </Button>
          ) : (
            <Button variant="primary" href="/student/internships" disabled={!profile.readyToApply}>
              {t("Find internships")}
            </Button>
          )}
        </div>
      </section>
      </div>
      <aside className="ui-sticky flex flex-col gap-4">
        <section className="ui-card ui-pad flex flex-col gap-4" aria-labelledby="preview-title">
          <h2 id="preview-title" className="ui-aside-title">
            {t("How companies see you")}
          </h2>
          <div className="flex items-center gap-3">
            <Avatar name={form.fullName || profile.fullName} size={56} />
            <div className="min-w-0">
              <div className="ui-heading-s truncate">{form.fullName || profile.fullName}</div>
              <div className="ui-muted">
                {profile.department ? t(profile.department) : t("Department not set")}
                {profile.yearOfStudy ? `, ${t("Year {n}", { n: profile.yearOfStudy })}` : ""}
              </div>
            </div>
          </div>
          {profile.skills.length > 0 && (
            <div className="ui-chips">
              {profile.skills.slice(0, 5).map((k) => (
                <StaticChip key={k}>{k}</StaticChip>
              ))}
              {profile.skills.length > 5 && <StaticChip>+{profile.skills.length - 5}</StaticChip>}
            </div>
          )}
          <div className="ui-meta">
            {profile.district && (
              <span>
                <MapPin {...ICON} />
                {profile.district}
              </span>
            )}
            <span>
              <ShieldCheck {...ICON} />
              {t("Verified UR student")}
            </span>
          </div>
        </section>
        <section className="ui-card ui-pad flex flex-col gap-3" aria-labelledby="checklist-title">
          <h2 id="checklist-title" className="ui-aside-title">
            {profile.readyToApply ? t("Ready to apply") : t("Still to do")}
          </h2>
          <p className="ui-muted">{t("Items marked \"needed\" must be done before you send applications.")}</p>
          <div className="ui-checklist">
            {checklist.map((c) => (
              <button key={c.label} type="button" className={c.done ? "is-done" : "is-todo"} onClick={() => setStep(c.step)}>
                {c.done ? <CheckCircle2 {...ICON} /> : <Circle {...ICON} />}
                <span className="flex-1">{c.label}</span>
                {!c.done && c.needed && <span className="ui-red text-sm ui-medium">{t("needed")}</span>}
              </button>
            ))}
          </div>
        </section>
      </aside>
      </div>
    </div>
  );
}

export default function StudentProfilePage() {
  const { t } = useI18n();
  return (
    <Page title={t("Profile")}>
      <Suspense fallback={<Skeleton height={420} />}>
        <ProfileEditor />
      </Suspense>
    </Page>
  );
}
