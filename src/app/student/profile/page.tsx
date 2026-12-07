"use client";

import {
  Check,
  CheckCircle2,
  Circle,
  Eye,
  FileText,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  Upload,
  Download,
} from "lucide-react";
import { useSearchParams } from "next/navigation";
import {
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type DragEvent,
  type ReactNode,
} from "react";
import { api, ApiError, canPreview, CV_ACCEPT, isCvFile, openFile } from "@/lib/api";
import { fmtDate, YEARS_OF_STUDY } from "@/lib/format";
import { useApi, useMeta } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { useToast } from "@/lib/toast";
import type { StudentProfile } from "@/lib/types";
import { Page } from "@/components/shell";
import {
  Avatar,
  Button,
  Chip,
  RequiredMark,
  RequiredNote,
  cx,
  ErrorNote,
  Field,
  ICON,
  Input,
  Select,
  Skeleton,
  StaticChip,
  Stepper,
  TextArea,
  TextButton,
  Tip,
} from "@/components/ui";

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

function hasContent(p: StudentProfile) {
  return !!(
    p.phone ||
    p.department ||
    p.yearOfStudy ||
    p.bio ||
    p.skills.length ||
    p.hasCv
  );
}

function ProfileEditor() {
  const { t, locale } = useI18n();
  const meta = useMeta();
  const toast = useToast();
  const welcome = useSearchParams().get("welcome") === "1";
  const {
    data: profile,
    setData: setProfile,
    error,
    loading,
  } = useApi<StudentProfile>("/api/student/profile");
  const [form, setForm] = useState<Form | null>(null);
  const [step, setStep] = useState(0);
  const [saveState, setSaveState] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [saveError, setSaveError] = useState<string | null>(null);
  const [customSkill, setCustomSkill] = useState("");
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const dirty = useRef<Partial<Form>>({});
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  // Preview first when the student already has a profile; straight into the form when it is new.
  const [mode, setMode] = useState<"view" | "edit" | null>(null);

  useEffect(() => {
    if (profile && !form) setForm(toForm(profile));
  }, [profile, form]);

  useEffect(() => {
    if (profile && mode === null)
      setMode(welcome || !hasContent(profile) ? "edit" : "view");
  }, [profile, mode, welcome]);

  const flush = useCallback(async () => {
    const changes = dirty.current;
    if (!Object.keys(changes).length) return;
    dirty.current = {};
    setSaveState("saving");
    const body: Record<string, unknown> = { ...changes };
    if ("yearOfStudy" in changes)
      body.yearOfStudy = changes.yearOfStudy
        ? Number(changes.yearOfStudy)
        : null;
    if ("dateOfBirth" in changes && !changes.dateOfBirth)
      delete body.dateOfBirth;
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
      setProfile(
        await api.put<StudentProfile>("/api/student/profile/skills", {
          skills,
        }),
      );
      setSaveState("saved");
    } catch (e) {
      setSaveState("error");
      toast.show(
        e instanceof ApiError
          ? e.message
          : t("Something went wrong. Try again."),
      );
    }
  };

  const upload = async (file: File | undefined) => {
    if (!file) return;
    if (!isCvFile(file.name))
      return toast.show(t("Upload your CV as PDF, Word, ODT, RTF, text or an image."));
    if (file.size > 5 * 1024 * 1024)
      return toast.show(
        t("CVs can be up to 5 MB. Yours is {n} MB.", {
          n: (file.size / 1048576).toFixed(1),
        }),
      );
    setUploading(true);
    try {
      setProfile(
        await api.upload<StudentProfile>("/api/student/profile/cv", file),
      );
      setSaveState("saved");
    } catch (e) {
      toast.show(
        e instanceof ApiError
          ? e.message
          : t("Something went wrong. Try again."),
      );
    } finally {
      setUploading(false);
    }
  };

  const removeCv = async () => {
    try {
      setProfile(await api.del<StudentProfile>("/api/student/profile/cv"));
      toast.show(
        t("CV removed. Upload a new one before you send applications."),
      );
    } catch (e) {
      toast.show(
        e instanceof ApiError
          ? e.message
          : t("Something went wrong. Try again."),
      );
    }
  };

  if (error)
    return (
      <Page title={t("Profile")}>
        <ErrorNote message={error.message} />
      </Page>
    );
  if (loading || !profile || !form || !mode) return <ProfileLoading />;

  const openEdit = (to: number) => {
    setStep(to);
    setMode("edit");
    window.scrollTo({ top: 0 });
  };
  const finishEdit = () => {
    if (timer.current) clearTimeout(timer.current);
    void flush();
    setMode("view");
    window.scrollTo({ top: 0 });
  };

  const steps = [t("Personal"), t("Academic"), t("Skills"), t("CV")];
  const done = [
    !!(
      profile.phone &&
      profile.gender &&
      profile.dateOfBirth &&
      profile.district
    ),
    !!(profile.department && profile.yearOfStudy),
    profile.skills.length > 0,
    profile.hasCv,
  ];
  const skills = meta?.skills ?? [];
  const toggleSkill = (s: string) =>
    saveSkills(
      profile.skills.includes(s)
        ? profile.skills.filter((x) => x !== s)
        : [...profile.skills, s],
    );
  const extraSkills = profile.skills.filter((s) => !skills.includes(s));

  const checklist = [
    { label: t("Phone"), done: !!profile.phone, needed: true, step: 0 },
    { label: t("Gender"), done: !!profile.gender, needed: false, step: 0 },
    {
      label: t("Date of birth"),
      done: !!profile.dateOfBirth,
      needed: false,
      step: 0,
    },
    {
      label: t("District you live in"),
      done: !!profile.district,
      needed: false,
      step: 0,
    },
    {
      label: t("Department"),
      done: !!profile.department,
      needed: true,
      step: 1,
    },
    {
      label: t("Year of study"),
      done: !!profile.yearOfStudy,
      needed: true,
      step: 1,
    },
    { label: t("About you"), done: !!profile.bio, needed: false, step: 1 },
    {
      label: t("Skills"),
      done: profile.skills.length > 0,
      needed: true,
      step: 2,
    },
    { label: t("CV"), done: profile.hasCv, needed: true, step: 3 },
  ];

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    void upload(e.dataTransfer.files?.[0]);
  };

  const checklistCard = (
    <section
      className="ui-card ui-pad flex flex-col gap-3"
      aria-labelledby="checklist-title"
    >
      <h2 id="checklist-title" className="ui-aside-title">
        {profile.readyToApply ? t("Ready to apply") : t("Still to do")}
      </h2>
      <p className="ui-muted">
        {t("Items marked")}{" "}
        <span className="ui-req" aria-hidden="true">
          *
        </span>{" "}
        {t("must be done before you send applications.")}
      </p>
      <div className="ui-checklist">
        {checklist.map((c) => (
          <button
            key={c.label}
            type="button"
            className={c.done ? "is-done" : "is-todo"}
            onClick={() => openEdit(c.step)}
          >
            {c.done ? <CheckCircle2 {...ICON} /> : <Circle {...ICON} />}
            <span className="flex-1">
              {c.label}
              {c.needed && <RequiredMark />}
            </span>
          </button>
        ))}
      </div>
    </section>
  );

  const editView = (
    <div className="flex flex-col gap-6">
      {welcome && (
        <Tip icon={CheckCircle2}>
          {t(
            "Your account is ready. Fill in your profile once; it goes with every application.",
          )}
        </Tip>
      )}
      <div className="ui-split">
        <div className="flex flex-col gap-6 min-w-0">
          <div className="ui-card ui-pad flex flex-col gap-6">
            <Stepper steps={steps} current={step} done={done} />
            <div className="flex items-center gap-4">
              <div className="ui-bar flex-1" aria-hidden>
                <span style={{ width: `${profile.completion}%` }} />
              </div>
              <span className="ui-muted">
                {t("{n}% complete", { n: profile.completion })}
              </span>
            </div>
          </div>

          <section
            className="ui-card ui-pad-l flex flex-col gap-6"
            aria-labelledby="step-title"
          >
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <h2 id="step-title" className="ui-heading-m">
                {steps[step]}
              </h2>
              <span
                className={cx("ui-help", saveState === "error" && "ui-red")}
                aria-live="polite"
              >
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
            {saveError && Object.keys(fieldErrors).length === 0 && (
              <ErrorNote message={saveError} />
            )}

            {step < 2 && <RequiredNote />}
            {step === 0 && (
              <div className="grid gap-5 md:grid-cols-2">
                <Field
                  required
                  label={t("Full name")}
                  htmlFor="fullName"
                  error={fieldErrors.fullName}
                >
                  <Input
                    id="fullName"
                    value={form.fullName}
                    onChange={(e) => change("fullName", e.target.value)}
                  />
                </Field>
                <Field
                  label={t("Student number")}
                  htmlFor="sn"
                  help={t("Contact the internship office to change it.")}
                >
                  <Input id="sn" value={profile.studentNumber} disabled />
                </Field>
                <Field label={t("School")} htmlFor="school">
                  <Input id="school" value={profile.school} disabled />
                </Field>
                <Field
                  required
                  label={t("Phone")}
                  htmlFor="phone"
                  error={fieldErrors.phone}
                  help={t("10 digits, like 0788 123 456.")}
                >
                  <Input
                    id="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    value={form.phone}
                    onChange={(e) => change("phone", e.target.value)}
                  />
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
                      {
                        value: "Prefer not to say",
                        label: t("Prefer not to say"),
                      },
                    ]}
                  />
                </Field>
                <Field
                  label={t("Date of birth")}
                  htmlFor="dob"
                  error={fieldErrors.dateOfBirth}
                >
                  <Input
                    id="dob"
                    type="date"
                    value={form.dateOfBirth}
                    max={new Date().toISOString().slice(0, 10)}
                    onChange={(e) => change("dateOfBirth", e.target.value)}
                  />
                </Field>
                <Field
                  label={t("District you live in")}
                  htmlFor="district"
                  error={fieldErrors.district}
                >
                  <Select
                    id="district"
                    value={form.district}
                    onChange={(e) => change("district", e.target.value)}
                    placeholder={t("Choose a district")}
                    options={(meta?.districts ?? []).map((d) => ({
                      value: d,
                      label: d,
                    }))}
                  />
                </Field>
              </div>
            )}

            {step === 1 && (
              <div className="grid gap-5 md:grid-cols-2">
                <Field
                  required
                  label={t("Department")}
                  htmlFor="department"
                  error={fieldErrors.department}
                >
                  <Select
                    id="department"
                    value={form.department}
                    onChange={(e) => change("department", e.target.value)}
                    placeholder={t("Choose a department")}
                    options={(meta?.departments ?? []).map((d) => ({
                      value: d,
                      label: t(d),
                    }))}
                  />
                </Field>
                <Field
                  required
                  label={t("Year of study")}
                  htmlFor="year"
                  error={fieldErrors.yearOfStudy}
                >
                  <Select
                    id="year"
                    value={form.yearOfStudy}
                    onChange={(e) => change("yearOfStudy", e.target.value)}
                    placeholder={t("Choose a year")}
                    options={YEARS_OF_STUDY.map((y) => ({
                      value: String(y),
                      label: t("Year {n}", { n: y }),
                    }))}
                  />
                </Field>
                <Field
                  className="md:col-span-2"
                  label={t("About you")}
                  htmlFor="bio"
                  error={fieldErrors.bio}
                  help={t(
                    "Two or three sentences companies read first. {n} of 2000 characters.",
                    { n: form.bio.length },
                  )}
                >
                  <TextArea
                    id="bio"
                    value={form.bio}
                    maxLength={2000}
                    onChange={(e) => change("bio", e.target.value)}
                  />
                </Field>
                <Field label={t("LinkedIn")} htmlFor="linkedin">
                  <Input
                    id="linkedin"
                    type="url"
                    placeholder="https://linkedin.com/in/…"
                    value={form.linkedinUrl}
                    onChange={(e) => change("linkedinUrl", e.target.value)}
                  />
                </Field>
                <Field label={t("GitHub")} htmlFor="github">
                  <Input
                    id="github"
                    type="url"
                    placeholder="https://github.com/…"
                    value={form.githubUrl}
                    onChange={(e) => change("githubUrl", e.target.value)}
                  />
                </Field>
              </div>
            )}

            {step === 2 && (
              <div className="flex flex-col gap-4">
                <p className="ui-soft">
                  {t(
                    "Pick the skills you can use today. Companies search by them.",
                  )}
                </p>
                <div className="ui-chips">
                  {skills.map((s) => (
                    <Chip
                      key={s}
                      selected={profile.skills.includes(s)}
                      onClick={() => toggleSkill(s)}
                    >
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
                    if (s && !profile.skills.includes(s))
                      void saveSkills([...profile.skills, s]);
                    setCustomSkill("");
                  }}
                >
                  <Field
                    label={t("Another skill")}
                    htmlFor="custom"
                    className="flex-1 min-w-[220px]"
                  >
                    <Input
                      id="custom"
                      value={customSkill}
                      maxLength={60}
                      onChange={(e) => setCustomSkill(e.target.value)}
                    />
                  </Field>
                  <Button
                    type="submit"
                    icon={Plus}
                    disabled={!customSkill.trim()}
                  >
                    {t("Add")}
                  </Button>
                </form>
                <p className="ui-muted">
                  {t("{n} of 20 skills picked", { n: profile.skills.length })}
                </p>
              </div>
            )}

            {step === 3 && (
              <div className="flex flex-col gap-4">
                {profile.hasCv && (
                  <div className="ui-file flex-wrap">
                    <FileText {...ICON} />
                    <div className="min-w-0 flex-1">
                      <div className="ui-medium truncate">{profile.cvName}</div>
                      {profile.cvUploadedAt && (
                        <div className="ui-muted">
                          {t("Uploaded {date}", {
                            date: fmtDate(profile.cvUploadedAt, locale, true),
                          })}
                        </div>
                      )}
                    </div>
                    <TextButton
                      icon={canPreview(profile.cvName ?? "") ? Eye : Download}
                      onClick={() =>
                        openFile(
                          "/api/student/profile/cv",
                          profile.cvName ?? "CV.pdf",
                        ).catch((e) => toast.show(e.message))
                      }
                    >
                      {canPreview(profile.cvName ?? "") ? t("View") : t("Download")}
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
                  {uploading ? (
                    <Loader2 {...ICON} className="animate-spin" />
                  ) : (
                    <Upload {...ICON} />
                  )}
                  <div className="ui-medium">
                    {profile.hasCv
                      ? t("Drop a new file here to replace your CV")
                      : t("Drop your CV here")}
                  </div>
                  <div className="ui-muted">{t("PDF, Word, ODT, RTF, text or image, up to 5 MB")}</div>
                  <Button
                    small
                    onClick={() => fileInput.current?.click()}
                    loading={uploading}
                  >
                    {t("Choose a file")}
                  </Button>
                  <input
                    ref={fileInput}
                    type="file"
                    accept={CV_ACCEPT}
                    className="sr-only"
                    onChange={(e) => void upload(e.target.files?.[0])}
                    aria-label={t("Choose a file")}
                  />
                </div>
                {profile.readyToApply ? (
                  <Tip icon={CheckCircle2}>
                    {t("Your profile is ready. You can send applications.")}
                  </Tip>
                ) : (
                  <Tip info>
                    {t(
                      "To send applications you need: phone, department, year, at least one skill and your CV.",
                    )}
                  </Tip>
                )}
              </div>
            )}

            <div className="flex items-center justify-between gap-4 flex-wrap pt-2">
              <Button
                disabled={step === 0}
                onClick={() => setStep((s) => s - 1)}
              >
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
                <Button variant="primary" icon={Check} onClick={finishEdit}>
                  {t("Done")}
                </Button>
              )}
            </div>
          </section>
        </div>
        <aside className="ui-sticky flex flex-col gap-4">
          <section
            className="ui-card ui-pad flex flex-col gap-4"
            aria-labelledby="preview-title"
          >
            <h2 id="preview-title" className="ui-aside-title">
              {t("How companies see you")}
            </h2>
            <div className="flex items-center gap-3">
              <Avatar name={form.fullName || profile.fullName} size={56} />
              <div className="min-w-0">
                <div className="ui-heading-s truncate">
                  {form.fullName || profile.fullName}
                </div>
                <div className="ui-muted">
                  {profile.department
                    ? t(profile.department)
                    : t("Department not set")}
                  {profile.yearOfStudy
                    ? `, ${t("Year {n}", { n: profile.yearOfStudy })}`
                    : ""}
                </div>
              </div>
            </div>
            {profile.skills.length > 0 && (
              <div className="ui-chips">
                {profile.skills.slice(0, 5).map((k) => (
                  <StaticChip key={k}>{k}</StaticChip>
                ))}
                {profile.skills.length > 5 && (
                  <StaticChip>+{profile.skills.length - 5}</StaticChip>
                )}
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
          {checklistCard}
        </aside>
      </div>
    </div>
  );

  const notAdded = <span className="ui-muted">{t("Not added")}</span>;
  const details: [string, ReactNode][] = [
    [t("Email"), profile.email],
    [t("Phone"), profile.phone || notAdded],
    [t("Gender"), profile.gender ? t(profile.gender) : notAdded],
    [
      t("Date of birth"),
      profile.dateOfBirth
        ? fmtDate(profile.dateOfBirth, locale, true)
        : notAdded,
    ],
    [t("District you live in"), profile.district || notAdded],
    [t("Department"), profile.department ? t(profile.department) : notAdded],
    [
      t("Year of study"),
      profile.yearOfStudy
        ? t("Year {n}", { n: profile.yearOfStudy })
        : notAdded,
    ],
    [
      "LinkedIn",
      profile.linkedinUrl ? (
        <a
          className="ui-link"
          href={profile.linkedinUrl}
          target="_blank"
          rel="noreferrer"
        >
          {profile.linkedinUrl.replace(/^https?:\/\/(www\.)?/, "")}
        </a>
      ) : (
        notAdded
      ),
    ],
    [
      "GitHub",
      profile.githubUrl ? (
        <a
          className="ui-link"
          href={profile.githubUrl}
          target="_blank"
          rel="noreferrer"
        >
          {profile.githubUrl.replace(/^https?:\/\/(www\.)?/, "")}
        </a>
      ) : (
        notAdded
      ),
    ],
  ];

  const sectionHead = (id: string, title: string, to: number) => (
    <div className="flex items-center justify-between gap-3">
      <h2 id={id} className="ui-heading-s">
        {title}
      </h2>
      <TextButton
        icon={Pencil}
        onClick={() => openEdit(to)}
        aria-label={t("Edit {section}", { section: title })}
      >
        {t("Edit")}
      </TextButton>
    </div>
  );

  const preview = (
    <div className="ui-split">
      <div className="flex flex-col gap-6 min-w-0">
        <Tip info icon={Eye}>
          {t("This is what companies see when you apply.")}
        </Tip>
        <section
          className="ui-card ui-pad-l flex flex-col gap-5"
          aria-labelledby="pv-name"
        >
          <div className="ui-idrow flex items-center gap-4 flex-wrap">
            <Avatar name={profile.fullName} size={72} />
            <div className="min-w-0 flex-1">
              <h2 id="pv-name" className="ui-heading-m">
                {profile.fullName}
              </h2>
              <div className="ui-muted">
                {profile.department
                  ? t(profile.department)
                  : t("Department not set")}
                {profile.yearOfStudy
                  ? `, ${t("Year {n}", { n: profile.yearOfStudy })}`
                  : ""}{" "}
                · {profile.school}
              </div>
              <div className="ui-meta mt-1">
                <span>
                  <ShieldCheck {...ICON} />
                  <span className="ui-meta-text">
                    {t("Verified UR student")} · {profile.studentNumber}
                  </span>
                </span>
              </div>
            </div>
          </div>
          {profile.bio ? (
            <p className="ui-soft whitespace-pre-line">{profile.bio}</p>
          ) : (
            <p className="ui-muted">
              {t("No introduction yet.")}{" "}
              <button
                type="button"
                className="ui-link"
                onClick={() => openEdit(1)}
              >
                {t("Add one")}
              </button>
            </p>
          )}
        </section>

        <section
          className="ui-card ui-pad-l flex flex-col gap-5"
          aria-labelledby="pv-details"
        >
          {sectionHead("pv-details", t("Details"), 0)}
          <dl className="ui-dl">
            {details.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section
          className="ui-card ui-pad-l flex flex-col gap-5"
          aria-labelledby="pv-skills"
        >
          {sectionHead("pv-skills", t("Skills"), 2)}
          {profile.skills.length > 0 ? (
            <div className="ui-chips">
              {profile.skills.map((k) => (
                <StaticChip key={k}>{k}</StaticChip>
              ))}
            </div>
          ) : (
            <p className="ui-muted">
              {t("No skills yet. Companies search by them.")}
            </p>
          )}
        </section>

        <section
          className="ui-card ui-pad-l flex flex-col gap-5"
          aria-labelledby="pv-cv"
        >
          {sectionHead("pv-cv", t("CV"), 3)}
          {profile.hasCv ? (
            <div className="ui-file flex-wrap">
              <FileText {...ICON} />
              <div className="min-w-0 flex-1">
                <div className="ui-medium truncate">{profile.cvName}</div>
                {profile.cvUploadedAt && (
                  <div className="ui-muted">
                    {t("Uploaded {date}", {
                      date: fmtDate(profile.cvUploadedAt, locale, true),
                    })}
                  </div>
                )}
              </div>
              <TextButton
                icon={canPreview(profile.cvName ?? "") ? Eye : Download}
                onClick={() =>
                  openFile(
                    "/api/student/profile/cv",
                    profile.cvName ?? "CV.pdf",
                  ).catch((e) => toast.show(e.message))
                }
              >
                {canPreview(profile.cvName ?? "") ? t("View") : t("Download")}
              </TextButton>
            </div>
          ) : (
            <p className="ui-muted">
              {t("No CV yet. You need one to send applications.")}
            </p>
          )}
        </section>
      </div>
      <aside className="ui-sticky flex flex-col gap-4">
        <section
          className="ui-card ui-pad flex flex-col gap-3"
          aria-labelledby="pv-complete"
        >
          <h2 id="pv-complete" className="ui-aside-title">
            {t("{n}% complete", { n: profile.completion })}
          </h2>
          <div className="ui-bar" aria-hidden>
            <span style={{ width: `${profile.completion}%` }} />
          </div>
        </section>
        {checklistCard}
      </aside>
    </div>
  );

  return (
    <Page
      title={t("Profile")}
      actions={
        mode === "view" ? (
          <Button variant="primary" icon={Pencil} onClick={() => openEdit(0)}>
            {t("Update profile")}
          </Button>
        ) : hasContent(profile) ? (
          <Button icon={Check} onClick={finishEdit}>
            {t("Done")}
          </Button>
        ) : undefined
      }
    >
      {mode === "view" ? preview : editView}
    </Page>
  );
}

function ProfileLoading() {
  const { t } = useI18n();
  return (
    <Page title={t("Profile")}>
      <Skeleton height={420} />
    </Page>
  );
}

export default function StudentProfilePage() {
  return (
    <Suspense fallback={<ProfileLoading />}>
      <ProfileEditor />
    </Suspense>
  );
}
