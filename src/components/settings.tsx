"use client";

import { CheckCircle2, MailCheck } from "lucide-react";
import { useState, type FormEvent } from "react";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useI18n, type Locale } from "@/lib/i18n";
import { useTheme, type ThemePref } from "@/lib/theme";
import { useToast } from "@/lib/toast";
import type { Account } from "@/lib/types";
import { HELP_EMAIL, roleLabel } from "./shell";
import { Button, ErrorNote, Field, Input, Seg, Tip, Toggle , PasswordInput} from "./ui";

export function SettingsView() {
  const { t, locale, setLocale } = useI18n();
  const theme = useTheme();
  const { user, setUser } = useAuth();
  const toast = useToast();
  const [name, setName] = useState(user?.fullName ?? "");
  const [pw, setPw] = useState({ current: "", next: "" });
  const [pwError, setPwError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  if (!user) return null;

  const patch = async (body: Partial<Pick<Account, "fullName" | "locale" | "emailNotifications">>, what: string) => {
    setBusy(what);
    try {
      setUser(await api.patch<Account>("/api/account", body));
      toast.show(t("Saved"));
    } catch (e) {
      toast.show(e instanceof ApiError ? e.message : t("Something went wrong. Try again."));
    } finally {
      setBusy(null);
    }
  };

  const changePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPwError(null);
    if (pw.next.length < 8) return setPwError(t("Passwords need at least 8 characters. You typed {n}.", { n: pw.next.length }));
    setBusy("password");
    try {
      await api.post("/api/account/password", { currentPassword: pw.current, newPassword: pw.next });
      setPw({ current: "", next: "" });
      toast.show(t("Password changed"));
    } catch (err) {
      setPwError(err instanceof ApiError ? err.message : t("Something went wrong. Try again."));
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-2 items-start">
      <div className="flex flex-col gap-6">
      <section className="ui-card ui-pad flex flex-col gap-4">
        <h2 className="ui-heading-m">{t("Account")}</h2>
        <p className="ui-muted">
          {user.email} · {t(roleLabel(user.role))}
        </p>
        {!user.emailVerified && (
          <Tip
            info
            icon={MailCheck}
            action={
              <button
                type="button"
                className="ui-textbtn"
                onClick={() =>
                  api
                    .post("/api/account/resend-verification")
                    .then(() => toast.show(t("We sent you a new link.")))
                    .catch(() => toast.show(t("Something went wrong. Try again.")))
                }
              >
                <span>{t("Send the link again")}</span>
              </button>
            }
          >
            {t("Confirm your email so you get news about your applications.")}
          </Tip>
        )}
        <Field required label={t("Full name")} htmlFor="name">
          <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <div>
          <Button variant="primary" loading={busy === "name"} disabled={!name.trim() || name === user.fullName} onClick={() => patch({ fullName: name }, "name")}>
            {t("Save name")}
          </Button>
        </div>
      </section>

      <form onSubmit={changePassword} className="ui-card ui-pad flex flex-col gap-4" noValidate>
        <h2 className="ui-heading-m">{t("Password")}</h2>
        {pwError && <ErrorNote message={pwError} />}
        <Field required label={t("Current password")} htmlFor="current">
          <PasswordInput id="current" autoComplete="current-password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} />
        </Field>
        <Field required label={t("New password")} htmlFor="next" help={t("At least 8 characters.")}>
          <PasswordInput id="next" autoComplete="new-password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} />
        </Field>
        <div>
          <Button type="submit" variant="secondary" icon={CheckCircle2} loading={busy === "password"} disabled={!pw.current || !pw.next}>
            {t("Change password")}
          </Button>
        </div>
      </form>
      </div>
      <div className="flex flex-col gap-6">
      <section className="ui-card ui-pad flex flex-col gap-4">
        <h2 className="ui-heading-m">{t("Language")}</h2>
        <p className="ui-muted">{t("The app and your emails use this language.")}</p>
        <Seg<Locale>
          label={t("Language")}
          value={locale}
          onChange={(l) => {
            setLocale(l);
            void patch({ locale: l }, "locale");
          }}
          options={[
            { value: "en", label: "English" },
            { value: "fr", label: "Français" },
          ]}
        />
      </section>

      <section className="ui-card ui-pad flex flex-col gap-4">
        <h2 className="ui-heading-m">{t("Appearance")}</h2>
        <p className="ui-muted">{t("Dark mode uses a black background with soft white text. It is easier on the eyes at night.")}</p>
        <Seg<ThemePref>
          label={t("Appearance")}
          value={theme.pref}
          onChange={theme.setPref}
          options={[
            { value: "light", label: t("Light") },
            { value: "dark", label: t("Dark") },
            { value: "system", label: t("Match device") },
          ]}
        />
      </section>

      <section className="ui-card ui-pad flex items-center gap-4">
        <div className="flex-1">
          <h2 className="ui-heading-m">{t("Email notifications")}</h2>
          <p className="ui-muted">{t("Get an email when something changes on your applications.")}</p>
        </div>
        <Toggle on={user.emailNotifications} label={t("Email notifications")} onChange={(v) => patch({ emailNotifications: v }, "email")} />
      </section>

      <section className="ui-card ui-pad flex flex-col gap-3">
        <h2 className="ui-heading-m">{t("Help")}</h2>
        <p className="ui-soft">{t("Questions about an internship, your account or a company? Write to the School of ICT internship office.")}</p>
        <a className="ui-link" href={`mailto:${HELP_EMAIL}`}>
          {HELP_EMAIL}
        </a>
      </section>
      </div>
    </div>
  );
}
