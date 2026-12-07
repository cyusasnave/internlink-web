"use client";

import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { api, ApiError } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { AuthLayout } from "@/components/auth-layout";
import { Button, ErrorNote, Field, Tip , PasswordInput} from "@/components/ui";

function ResetForm() {
  const { t } = useI18n();
  const token = useSearchParams().get("token") ?? "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 8) return setError(t("Passwords need at least 8 characters. You typed {n}.", { n: password.length }));
    if (password !== confirm) return setError(t("The two passwords are different. Type the same password twice."));
    setBusy(true);
    try {
      await api.post("/api/auth/reset-password", { token, password });
      setDone(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t("Something went wrong. Try again."));
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <div className="flex flex-col gap-6">
        <h1 className="ui-display-m">{t("Password changed")}</h1>
        <Tip icon={CheckCircle2}>{t("Your new password is saved. Sign in with it now.")}</Tip>
        <Button variant="primary" href="/login">
          {t("Sign in")}
        </Button>
      </div>
    );
  }
  return (
    <form onSubmit={submit} className="flex flex-col gap-6" noValidate>
      <h1 className="ui-display-m">{t("Choose a new password")}</h1>
      {!token && <ErrorNote message={t("This link is missing its code. Open the link from your email again.")} />}
      {error && <ErrorNote message={error} />}
      <Field required label={t("New password")} htmlFor="password" help={t("At least 8 characters.")}>
        <PasswordInput id="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
      </Field>
      <Field required label={t("Type it again")} htmlFor="confirm">
        <PasswordInput id="confirm" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
      </Field>
      <Button type="submit" variant="primary" block loading={busy} disabled={!token}>
        {t("Save new password")}
      </Button>
      <Link className="ui-link" href="/login">
        {t("Back to sign in")}
      </Link>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <AuthLayout>
      <Suspense>
        <ResetForm />
      </Suspense>
    </AuthLayout>
  );
}
