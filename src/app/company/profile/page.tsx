"use client";

import { CheckCircle2, Clock, Globe, Mail, MapPin, Phone, ShieldCheck, Upload, XCircle } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { api, ApiError } from "@/lib/api";
import { useApi, useMeta, useUnsavedWarning } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { useToast } from "@/lib/toast";
import type { CompanyProfile } from "@/lib/types";
import { Page } from "@/components/shell";
import { Button, CompanyLogo, ErrorNote, Field, ICON, Input, Select, Skeleton, TextArea, Tip } from "@/components/ui";

type Form = { name: string; description: string; website: string; industry: string; district: string; address: string; phone: string; registrationNumber: string };

export default function CompanyProfilePage() {
  const { t } = useI18n();
  const meta = useMeta();
  const toast = useToast();
  const { data: p, setData, error, loading } = useApi<CompanyProfile>("/api/company/profile");
  const [f, setF] = useState<Form | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const saved = p
    ? { name: p.name, description: p.description ?? "", website: p.website ?? "", industry: p.industry ?? "", district: p.district ?? "", address: p.address ?? "", phone: p.phone ?? "", registrationNumber: p.registrationNumber ?? "" }
    : null;
  useUnsavedWarning(!!f && !!saved && !busy && JSON.stringify(f) !== JSON.stringify(saved));

  useEffect(() => {
    if (p && !f)
      setF({
        name: p.name,
        description: p.description ?? "",
        website: p.website ?? "",
        industry: p.industry ?? "",
        district: p.district ?? "",
        address: p.address ?? "",
        phone: p.phone ?? "",
        registrationNumber: p.registrationNumber ?? "",
      });
  }, [p, f]);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!f) return;
    setBusy(true);
    setErrors({});
    try {
      setData(await api.put<CompanyProfile>("/api/company/profile", f));
      toast.show(t("Saved"));
    } catch (err) {
      if (err instanceof ApiError) {
        setErrors(err.fieldErrors);
        toast.show(err.message);
      }
    } finally {
      setBusy(false);
    }
  };

  const uploadLogo = async (fileObj?: File) => {
    if (!fileObj) return;
    setUploading(true);
    try {
      setData(await api.upload<CompanyProfile>("/api/company/profile/logo", fileObj));
      toast.show(t("Logo updated."));
    } catch (err) {
      toast.show(err instanceof ApiError ? err.message : t("Something went wrong. Try again."));
    } finally {
      setUploading(false);
    }
  };

  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF((x) => (x ? { ...x, [k]: e.target.value } : x));

  return (
    <Page title={t("Company profile")}>
      {error && <ErrorNote message={error.message} />}
      {loading || !p || !f ? (
        <Skeleton height={420} />
      ) : (
        <div className="ui-split">
        <div className="flex flex-col gap-6 min-w-0">
          <section className="ui-card ui-pad ui-idrow flex items-center gap-4 flex-wrap">
            <CompanyLogo company={p} size={72} />
            <div className="flex-1 min-w-0">
              <div className="ui-heading-s">{t("Logo")}</div>
              <div className="ui-muted">{t("PNG, JPG or WebP, up to 2 MB. Square works best.")}</div>
            </div>
            <Button icon={Upload} loading={uploading} onClick={() => file.current?.click()}>
              {t("Upload logo")}
            </Button>
            <input ref={file} type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" aria-label={t("Upload logo")} onChange={(e) => void uploadLogo(e.target.files?.[0])} />
          </section>
          <form onSubmit={save} className="ui-card ui-pad-l flex flex-col gap-5" noValidate>
            <Field label={t("Company name")} htmlFor="name" error={errors.name}>
              <Input id="name" value={f.name} onChange={set("name")} />
            </Field>
            <Field label={t("About the company")} htmlFor="desc" help={t("Students read this on every internship you post.")}>
              <TextArea id="desc" value={f.description} maxLength={4000} onChange={set("description")} />
            </Field>
            <div className="grid gap-5 md:grid-cols-2">
              <Field label={t("Industry")} htmlFor="industry">
                <Select id="industry" value={f.industry} onChange={set("industry")} placeholder={t("Choose")} options={(meta?.industries ?? []).map((i) => ({ value: i, label: t(i) }))} />
              </Field>
              <Field label={t("District")} htmlFor="district">
                <Select id="district" value={f.district} onChange={set("district")} placeholder={t("Choose a district")} options={(meta?.districts ?? []).map((d) => ({ value: d, label: d }))} />
              </Field>
              <Field label={t("Address")} htmlFor="address">
                <Input id="address" value={f.address} onChange={set("address")} />
              </Field>
              <Field label={t("Phone")} htmlFor="phone" error={errors.phone}>
                <Input id="phone" type="tel" value={f.phone} onChange={set("phone")} />
              </Field>
              <Field label={t("Website")} htmlFor="website">
                <Input id="website" type="url" placeholder="https://" value={f.website} onChange={set("website")} />
              </Field>
              <Field label={t("RDB registration number")} htmlFor="reg" help={t("Helps the internship office verify you.")}>
                <Input id="reg" value={f.registrationNumber} onChange={set("registrationNumber")} />
              </Field>
            </div>
            <div className="ui-muted">
              {t("Contact")}: {p.contactName} · {p.contactEmail}
            </div>
            <div>
              <Button type="submit" variant="primary" loading={busy}>
                {t("Save changes")}
              </Button>
            </div>
          </form>
        </div>
        <aside className="ui-sticky flex flex-col gap-4">
          {p.verificationStatus === "VERIFIED" && <Tip icon={CheckCircle2}>{t("Verified by the School of ICT internship office.")}</Tip>}
          {p.verificationStatus === "PENDING" && <Tip info icon={Clock}>{t("Waiting for verification by the internship office. A full profile helps them decide faster.")}</Tip>}
          {p.verificationStatus === "REJECTED" && (
            <Tip info icon={XCircle}>
              {t("Not verified.")} {p.verificationNote}
            </Tip>
          )}
          <section className="ui-card ui-pad flex flex-col gap-4" aria-labelledby="co-preview">
            <h2 id="co-preview" className="ui-aside-title">
              {t("How students see you")}
            </h2>
            <div className="flex items-center gap-3">
              <CompanyLogo company={{ id: p.id, name: f.name || p.name, logoUrl: p.logoUrl }} />
              <div className="min-w-0">
                <div className="ui-icard-co" style={{ color: "var(--charcoal-900)" }}>
                  <span className="ui-heading-s">{f.name || p.name}</span>
                  {p.verificationStatus === "VERIFIED" && <ShieldCheck {...ICON} />}
                </div>
                <div className="ui-muted">{f.industry ? t(f.industry) : t("Industry not set")}</div>
              </div>
            </div>
            {f.description ? <p className="ui-soft line-clamp-4 whitespace-pre-line">{f.description}</p> : <p className="ui-muted">{t("Add a short description so students know who you are.")}</p>}
            <div className="ui-meta flex-col" style={{ gap: 8 }}>
              {f.district && (
                <span>
                  <MapPin {...ICON} />
                  {[f.address, f.district].filter(Boolean).join(", ")}
                </span>
              )}
              {f.website && (
                <span>
                  <Globe {...ICON} />
                  {f.website.replace(/^https?:\/\//, "")}
                </span>
              )}
              {f.phone && (
                <span>
                  <Phone {...ICON} />
                  {f.phone}
                </span>
              )}
              <span>
                <Mail {...ICON} />
                {p.contactEmail}
              </span>
            </div>
          </section>
        </aside>
        </div>
      )}
    </Page>
  );
}
