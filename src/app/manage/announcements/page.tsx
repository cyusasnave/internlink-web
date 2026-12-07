"use client";

import { Megaphone, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { api, ApiError } from "@/lib/api";
import { fmtDate } from "@/lib/format";
import { useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { useToast } from "@/lib/toast";
import type { Announcement, Audience } from "@/lib/types";
import { Page } from "@/components/shell";
import { Button, EmptyState, ErrorNote, Field, Input, RequiredNote, Select, Skeleton, TextArea, TextButton, Toggle } from "@/components/ui";

const audienceLabel = (a: Audience) => (a === "ALL" ? "Everyone" : a === "STUDENTS" ? "Students" : "Companies");

export default function ManageAnnouncements() {
  const { t, locale } = useI18n();
  const toast = useToast();
  const { data, setData, error, loading } = useApi<Announcement[]>("/api/manage/announcements");
  const [form, setForm] = useState({ title: "", body: "", audience: "ALL" as Audience, expiresAt: "" });
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<number | null>(null);

  const create = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return setFormError(t("Enter a title."));
    setBusy(true);
    setFormError(null);
    try {
      const a = await api.post<Announcement>("/api/manage/announcements", { ...form, expiresAt: form.expiresAt || null, active: true });
      setData((all) => [a, ...(all ?? [])]);
      setForm({ title: "", body: "", audience: "ALL", expiresAt: "" });
      toast.show(t("Announcement posted."));
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : t("Something went wrong. Try again."));
    } finally {
      setBusy(false);
    }
  };

  const toggle = async (a: Announcement) => {
    try {
      const u = await api.put<Announcement>(`/api/manage/announcements/${a.id}`, { title: a.title, body: a.body, audience: a.audience, active: !a.active, expiresAt: a.expiresAt });
      setData((all) => all?.map((x) => (x.id === a.id ? u : x)) ?? all);
    } catch (err) {
      toast.show(err instanceof ApiError ? err.message : t("Something went wrong. Try again."));
    }
  };

  const remove = async (a: Announcement) => {
    try {
      await api.del(`/api/manage/announcements/${a.id}`);
      setData((all) => all?.filter((x) => x.id !== a.id) ?? all);
      setConfirm(null);
      toast.show(t("Announcement deleted."), {
        label: t("Undo"),
        onClick: async () => {
          const back = await api.post<Announcement>("/api/manage/announcements", { title: a.title, body: a.body, audience: a.audience, active: a.active, expiresAt: a.expiresAt }).catch(() => null);
          if (back) setData((all) => [back, ...(all ?? [])]);
        },
      });
    } catch (err) {
      toast.show(err instanceof ApiError ? err.message : t("Something went wrong. Try again."));
    }
  };

  return (
    <Page title={t("Announcements")}>
      <div className="ui-split">
      <form onSubmit={create} className="ui-card ui-pad flex flex-col gap-4 min-w-0" noValidate>
        <h2 className="ui-heading-m">{t("New announcement")}</h2>
        <RequiredNote />
        {formError && <ErrorNote message={formError} />}
        <Field required label={t("Title")} htmlFor="title" help={t("One short sentence. It shows at the top of the screen.")}>
          <Input id="title" maxLength={200} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        </Field>
        <Field label={t("Details")} htmlFor="body">
          <TextArea id="body" maxLength={4000} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
        </Field>
        <div className="grid gap-4 md:grid-cols-2">
          <Field required label={t("Who sees it")} htmlFor="aud">
            <Select id="aud" value={form.audience} onChange={(e) => setForm({ ...form, audience: e.target.value as Audience })} options={(["ALL", "STUDENTS", "COMPANIES"] as const).map((a) => ({ value: a, label: t(audienceLabel(a)) }))} />
          </Field>
          <Field label={t("Show until")} htmlFor="exp">
            <Input id="exp" type="date" min={new Date().toISOString().slice(0, 10)} value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} />
          </Field>
        </div>
        <div>
          <Button type="submit" variant="primary" icon={Megaphone} loading={busy}>
            {t("Post announcement")}
          </Button>
        </div>
      </form>
      <section className="flex flex-col gap-3" aria-labelledby="posted">
      <h2 id="posted" className="ui-aside-title">
        {t("Posted ({n})", { n: data?.length ?? 0 })}
      </h2>
      {error && <ErrorNote message={error.message} />}
      {loading && !data ? (
        <Skeleton height={200} />
      ) : !data || data.length === 0 ? (
        <div className="ui-card">
          <EmptyState icon={Megaphone} title={t("No announcements yet")} />
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {data.map((a) => (
            <div key={a.id} className="ui-row-card flex-wrap" style={{ alignItems: "flex-start", padding: 20 }}>
              <div className="min-w-0 basis-full">
                <div className="ui-medium">{a.title}</div>
                {a.body && <div className="ui-soft">{a.body}</div>}
                <div className="ui-muted">
                  {t(audienceLabel(a.audience))} · {fmtDate(a.createdAt, locale, true)}
                  {a.expiresAt ? ` · ${t("until {date}", { date: fmtDate(a.expiresAt, locale, true) })}` : ""}
                  {a.createdByName ? ` · ${a.createdByName}` : ""}
                </div>
              </div>
              <span className="flex items-center gap-2">
                <Toggle on={a.active} onChange={() => toggle(a)} label={t("Shown")} />
                <span className="ui-muted">{a.active ? t("Shown") : t("Hidden")}</span>
              </span>
              {confirm === a.id ? (
                <span className="flex gap-3">
                  <TextButton danger onClick={() => remove(a)}>
                    {t("Delete")}
                  </TextButton>
                  <TextButton onClick={() => setConfirm(null)}>{t("Keep")}</TextButton>
                </span>
              ) : (
                <TextButton danger icon={Trash2} onClick={() => setConfirm(a.id)}>
                  {t("Delete")}
                </TextButton>
              )}
            </div>
          ))}
        </div>
      )}
      </section>
      </div>
    </Page>
  );
}
