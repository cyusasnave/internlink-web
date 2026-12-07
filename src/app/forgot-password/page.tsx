"use client";

import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { api, ApiError } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { AuthLayout } from "@/components/auth-layout";
import { Button, ErrorNote, Field, Input, Tip } from "@/components/ui";

export default function ForgotPasswordPage() {
  const { t } = useI18n();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api.post("/api/auth/forgot-password", { email });
      setSent(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t("Something went wrong. Try again."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout>
      <form onSubmit={submit} className="flex flex-col gap-6" noValidate>
        <div className="flex flex-col gap-2">
          <h1 className="ui-display-m">{t("Choose a new password")}</h1>
          <p className="ui-muted">{t("Enter your email and we will send you a link to choose a new password.")}</p>
        </div>
        {error && <ErrorNote message={error} />}
        {sent ? (
          <Tip icon={CheckCircle2}>{t("If an account uses {email}, a link is on its way. Check your inbox.", { email })}</Tip>
        ) : (
          <>
            <Field required label={t("Email")} htmlFor="email">
              <Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </Field>
            <Button type="submit" variant="primary" block loading={busy}>
              {t("Send the link")}
            </Button>
          </>
        )}
        <Link className="ui-link" href="/login">
          {t("Back to sign in")}
        </Link>
      </form>
    </AuthLayout>
  );
}
