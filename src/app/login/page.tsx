"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState, type FormEvent } from "react";
import { ApiError } from "@/lib/api";
import { homePath, useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { AuthLayout } from "@/components/auth-layout";
import { Button, ErrorNote, Field, Input , PasswordInput} from "@/components/ui";

function LoginForm() {
  const { t } = useI18n();
  const { login, user, loading } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const next = params.get("next");
  useEffect(() => {
    if (!loading && user) router.replace(next && next.startsWith("/") ? next : homePath(user.role));
  }, [loading, user, next, router]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const u = await login(email, password);
      router.replace(next && next.startsWith("/") ? next : homePath(u.role));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t("Something went wrong. Try again."));
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-6" noValidate>
      <div className="flex flex-col gap-2">
        <h1 className="ui-display-m">{t("Welcome back")}</h1>
        <p className="ui-muted">{t("Sign in to see your internships and applications.")}</p>
      </div>
      {error && <ErrorNote message={error} />}
      <Field required label={t("Email")} htmlFor="email">
        <Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </Field>
      <Field required label={t("Password")} htmlFor="password">
        <PasswordInput id="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
      </Field>
      <Link className="ui-link" href="/forgot-password">
        {t("Forgot your password?")}
      </Link>
      <Button type="submit" variant="primary" block loading={busy}>
        {t("Sign in")}
      </Button>
      <p className="ui-muted">
        {t("New to UR InternLink?")}{" "}
        <Link className="ui-link" href="/register">
          {t("Create account")}
        </Link>
      </p>
    </form>
  );
}

export default function LoginPage() {
  return (
    <AuthLayout>
      <Suspense>
        <LoginForm />
      </Suspense>
    </AuthLayout>
  );
}
