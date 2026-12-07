"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { ApiError } from "@/lib/api";
import { homePath, useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { AuthLayout } from "@/components/auth-layout";
import { Button, ErrorNote, Field, Input, Seg , PasswordInput} from "@/components/ui";

type Kind = "student" | "company";

function RegisterForm() {
  const { t } = useI18n();
  const { registerStudent, registerCompany } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const [kind, setKind] = useState<Kind>(params.get("as") === "company" ? "company" : "student");
  const [form, setForm] = useState({ fullName: "", email: "", password: "", studentNumber: "", companyName: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.fullName.trim()) errs.fullName = kind === "student" ? t("Enter your full name.") : t("Enter the contact person's name.");
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) errs.email = t("Enter a valid email address.");
    if (form.password.length < 8) errs.password = t("Passwords need at least 8 characters. You typed {n}.", { n: form.password.length });
    if (kind === "student") {
      const digits = form.studentNumber.trim();
      if (!/^\d{9}$/.test(digits)) errs.studentNumber = t("Student numbers have 9 digits. You typed {n}.", { n: digits.replace(/\D/g, "").length });
    } else if (!form.companyName.trim()) errs.companyName = t("Enter the company name.");
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!validate()) return;
    setBusy(true);
    try {
      const u =
        kind === "student"
          ? await registerStudent({ fullName: form.fullName, email: form.email, password: form.password, studentNumber: form.studentNumber.trim() })
          : await registerCompany({ fullName: form.fullName, email: form.email, password: form.password, companyName: form.companyName });
      router.replace(u.role === "STUDENT" ? "/student/profile?welcome=1" : homePath(u.role));
    } catch (err) {
      if (err instanceof ApiError) {
        setErrors(err.fieldErrors);
        setError(err.message);
      } else setError(t("Something went wrong. Try again."));
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-6" noValidate>
      <div className="flex flex-col gap-2">
        <h1 className="ui-display-m">{t("Create your account")}</h1>
        <p className="ui-muted">{kind === "student" ? t("For School of ICT students at the University of Rwanda.") : t("For companies offering ICT internships.")}</p>
      </div>
      <Seg
        label={t("I am")}
        value={kind}
        onChange={(k) => {
          setKind(k);
          setErrors({});
        }}
        options={[
          { value: "student", label: t("A student") },
          { value: "company", label: t("A company") },
        ]}
      />
      {error && <ErrorNote message={error} />}
      {kind === "company" && (
        <Field required label={t("Company name")} htmlFor="companyName" error={errors.companyName}>
          <Input id="companyName" autoComplete="organization" value={form.companyName} onChange={set("companyName")} />
        </Field>
      )}
      <Field required label={kind === "student" ? t("Full name") : t("Your name")} htmlFor="fullName" error={errors.fullName}>
        <Input id="fullName" autoComplete="name" value={form.fullName} onChange={set("fullName")} />
      </Field>
      {kind === "student" && (
        <Field required label={t("Student number")} htmlFor="studentNumber" error={errors.studentNumber} help={t("9 digits, as on your student card.")}>
          <Input id="studentNumber" inputMode="numeric" maxLength={9} value={form.studentNumber} onChange={set("studentNumber")} />
        </Field>
      )}
      <Field required label={t("Email")} htmlFor="email" error={errors.email}>
        <Input id="email" type="email" autoComplete="email" value={form.email} onChange={set("email")} />
      </Field>
      <Field required label={t("Password")} htmlFor="password" error={errors.password} help={t("At least 8 characters.")}>
        <PasswordInput id="password" autoComplete="new-password" value={form.password} onChange={set("password")} />
      </Field>
      {kind === "company" && <p className="ui-muted">{t("The School of ICT internship office checks every company before it can post internships.")}</p>}
      <Button type="submit" variant="primary" block loading={busy}>
        {t("Create account")}
      </Button>
      <p className="ui-muted">
        {t("Already have an account?")}{" "}
        <Link className="ui-link" href="/login">
          {t("Sign in")}
        </Link>
      </p>
    </form>
  );
}

export default function RegisterPage() {
  return (
    <AuthLayout>
      <Suspense>
        <RegisterForm />
      </Suspense>
    </AuthLayout>
  );
}
