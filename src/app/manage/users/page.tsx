"use client";

import { UserPlus, Users } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState, type FormEvent } from "react";
import { api, ApiError, qs } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { fmtDate } from "@/lib/format";
import { useApi, useDebounced } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { useToast } from "@/lib/toast";
import type { Page as PageT, Role, UserRow } from "@/lib/types";
import { AdminOnly, Pager, SearchBox } from "@/components/manage";
import { Page, roleLabel } from "@/components/shell";
import { Avatar, Button, EmptyState, ErrorNote, Field, Input, PasswordInput, RequiredNote, Select, Skeleton, TextButton } from "@/components/ui";

const ROLES: Role[] = ["STUDENT", "COMPANY", "COORDINATOR", "SUPER_ADMIN"];

function Users_() {
  const { t, locale } = useI18n();
  const { user: me } = useAuth();
  const toast = useToast();
  const params = useSearchParams();
  const [q, setQ] = useState("");
  const [role, setRole] = useState(params.get("role") ?? "");
  const [page, setPage] = useState(0);
  const query = useDebounced(q);
  useEffect(() => setPage(0), [query, role]);
  const { data, setData, error, loading, reload } = useApi<PageT<UserRow>>(`/api/admin/users${qs({ q: query, role, page })}`);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ fullName: "", email: "", password: "", role: "COORDINATOR" as Role });
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState<number | null>(null);

  const replace = (u: UserRow) => setData((d) => (d ? { ...d, content: d.content.map((x) => (x.id === u.id ? u : x)) } : d));
  const run = async (fn: () => Promise<void>) => {
    try {
      await fn();
    } catch (e) {
      toast.show(e instanceof ApiError ? e.message : t("Something went wrong. Try again."));
    }
  };

  const create = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFormError(null);
    try {
      await api.post<UserRow>("/api/admin/users", form);
      setForm({ fullName: "", email: "", password: "", role: "COORDINATOR" });
      setAdding(false);
      toast.show(t("Account created. They got an email."));
      void reload();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : t("Something went wrong. Try again."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="flex gap-3 flex-wrap items-center">
        <div className="flex-1 min-w-[240px]">
          <SearchBox label={t("Search by name or email")} value={q} onChange={setQ} />
        </div>
        <div className="min-w-[200px]">
          <Select aria-label={t("Role")} value={role} onChange={(e) => setRole(e.target.value)} placeholder={t("All roles")} options={ROLES.map((r) => ({ value: r, label: t(roleLabel(r)) }))} />
        </div>
        <Button variant="primary" icon={UserPlus} onClick={() => setAdding((v) => !v)}>
          {t("Add staff account")}
        </Button>
      </div>
      {adding && (
        <form onSubmit={create} className="ui-card ui-pad flex flex-col gap-4 max-w-[860px]" noValidate>
          <h2 className="ui-heading-m">{t("Add staff account")}</h2>
          <p className="ui-muted">{t("Students and companies sign up themselves. Add coordinators and super admins here.")}</p>
          <RequiredNote />
          {formError && <ErrorNote message={formError} />}
          <div className="grid gap-4 md:grid-cols-2">
            <Field required label={t("Full name")} htmlFor="n">
              <Input id="n" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
            </Field>
            <Field required label={t("Email")} htmlFor="e">
              <Input id="e" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </Field>
            <Field required label={t("First password")} htmlFor="p" help={t("At least 8 characters. Ask them to change it.")}>
              <PasswordInput id="p" autoComplete="new-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </Field>
            <Field required label={t("Role")} htmlFor="r">
              <Select id="r" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as Role })} options={(["COORDINATOR", "SUPER_ADMIN"] as const).map((r) => ({ value: r, label: t(roleLabel(r)) }))} />
            </Field>
          </div>
          <div className="flex gap-2">
            <Button type="submit" variant="primary" loading={busy}>
              {t("Create account")}
            </Button>
            <Button onClick={() => setAdding(false)}>{t("Cancel")}</Button>
          </div>
        </form>
      )}
      {error && <ErrorNote message={error.message} />}
      {loading && !data ? (
        <Skeleton height={240} />
      ) : !data || data.content.length === 0 ? (
        <EmptyState icon={Users} title={t("No accounts match")} />
      ) : (
        <div className="ui-card ui-tablewrap">
          <table className="ui-table">
            <thead>
              <tr>
                <th scope="col">{t("Name")}</th>
                <th scope="col">{t("Role")}</th>
                <th scope="col">{t("Joined")}</th>
                <th scope="col">{t("Last sign-in")}</th>
                <th scope="col">{t("Status")}</th>
                <th scope="col">
                  <span className="sr-only">{t("Actions")}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {data.content.map((u) => {
                const staff = u.role === "COORDINATOR" || u.role === "SUPER_ADMIN";
                const self = u.id === me?.id;
                return (
                  <tr key={u.id}>
                    <td>
                      <span className="ui-cellperson">
                        <Avatar name={u.fullName} />
                        <span>
                          <span className="block">{u.fullName}</span>
                          <span className="ui-muted block font-normal">{u.email}</span>
                        </span>
                      </span>
                    </td>
                    <td>
                      {staff && !self ? (
                        <Select
                          aria-label={t("Role")}
                          value={u.role}
                          onChange={(e) => run(async () => replace(await api.put<UserRow>(`/api/admin/users/${u.id}/role`, { role: e.target.value })))}
                          options={(["COORDINATOR", "SUPER_ADMIN"] as const).map((r) => ({ value: r, label: t(roleLabel(r)) }))}
                        />
                      ) : (
                        t(roleLabel(u.role))
                      )}
                    </td>
                    <td className="whitespace-nowrap ui-muted">{fmtDate(u.createdAt, locale, true)}</td>
                    <td className="whitespace-nowrap ui-muted">{u.lastLoginAt ? fmtDate(u.lastLoginAt, locale, true) : "—"}</td>
                    <td>{u.enabled ? <span className="ui-status ui-status-accepted">{t("Active")}</span> : <span className="ui-status ui-status-withdrawn">{t("Turned off")}</span>}</td>
                    <td className="whitespace-nowrap">
                      {!self && (
                        <span className="flex gap-4 justify-end">
                          {u.enabled ? (
                            <TextButton danger onClick={() => run(async () => replace(await api.post<UserRow>(`/api/admin/users/${u.id}/disable`)))}>
                              {t("Turn off")}
                            </TextButton>
                          ) : (
                            <TextButton onClick={() => run(async () => replace(await api.post<UserRow>(`/api/admin/users/${u.id}/enable`)))}>{t("Turn on")}</TextButton>
                          )}
                          {confirm === u.id ? (
                            <>
                              <TextButton
                                danger
                                onClick={() =>
                                  run(async () => {
                                    await api.del(`/api/admin/users/${u.id}`);
                                    setConfirm(null);
                                    toast.show(t("Account deleted."));
                                    void reload();
                                  })
                                }
                              >
                                {t("Delete for good")}
                              </TextButton>
                              <TextButton onClick={() => setConfirm(null)}>{t("Keep")}</TextButton>
                            </>
                          ) : (
                            <TextButton danger onClick={() => setConfirm(u.id)}>
                              {t("Delete")}
                            </TextButton>
                          )}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {confirm !== null && <p className="ui-red">{t("Deleting an account also deletes its profile, applications and messages. Turning it off keeps them.")}</p>}
      <Pager page={data} onPage={setPage} />
    </>
  );
}

export default function ManageUsers() {
  const { t } = useI18n();
  return (
    <Page title={t("Users")}>
      <AdminOnly>
        <Suspense fallback={<Skeleton height={240} />}>
          <Users_ />
        </Suspense>
      </AdminOnly>
    </Page>
  );
}
