"use client";

import { Eye, FileText, Github, Linkedin, Mail, MapPin, Phone, ShieldCheck, Download } from "lucide-react";
import { canPreview, openFile } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { useToast } from "@/lib/toast";
import type { StudentProfile } from "@/lib/types";
import { Avatar, ICON, StaticChip, TextButton } from "./ui";

/** What a company (or the office) sees about a student. */
export function ApplicantProfile({ s, cvPath }: { s: StudentProfile; cvPath: string }) {
  const { t } = useI18n();
  const toast = useToast();
  return (
    <section className="ui-card ui-pad flex flex-col gap-5">
      <div className="ui-idrow flex items-center gap-4 flex-wrap">
        <Avatar name={s.fullName} size={72} />
        <div className="min-w-0 flex-1">
          <h2 className="ui-heading-m">{s.fullName}</h2>
          <div className="ui-muted">
            {s.department ? t(s.department) : t("Department not set")}
            {s.yearOfStudy ? `, ${t("Year {n}", { n: s.yearOfStudy })}` : ""} · {s.school}
          </div>
          <div className="ui-meta mt-1">
            <span>
              <ShieldCheck {...ICON} />
              {t("Verified UR student")} · {s.studentNumber}
            </span>
          </div>
        </div>
      </div>
      {s.bio && <p className="ui-soft max-w-prose whitespace-pre-line">{s.bio}</p>}
      {s.skills.length > 0 && (
        <div className="ui-chips">
          {s.skills.map((k) => (
            <StaticChip key={k}>{k}</StaticChip>
          ))}
        </div>
      )}
      <div className="ui-meta flex-col" style={{ gap: 10 }}>
        <span>
          <Mail {...ICON} />
          <a className="ui-link" href={`mailto:${s.email}`}>
            {s.email}
          </a>
        </span>
        {s.phone && (
          <span>
            <Phone {...ICON} />
            <a className="ui-link" href={`tel:${s.phone.replace(/\s/g, "")}`}>
              {s.phone}
            </a>
          </span>
        )}
        {s.district && (
          <span>
            <MapPin {...ICON} />
            {s.district}
          </span>
        )}
        {s.linkedinUrl && (
          <span>
            <Linkedin {...ICON} />
            <a className="ui-link" href={s.linkedinUrl} target="_blank" rel="noreferrer">
              LinkedIn
            </a>
          </span>
        )}
        {s.githubUrl && (
          <span>
            <Github {...ICON} />
            <a className="ui-link" href={s.githubUrl} target="_blank" rel="noreferrer">
              GitHub
            </a>
          </span>
        )}
      </div>
      {s.hasCv ? (
        <div className="ui-file flex-wrap">
          <FileText {...ICON} />
          <div className="min-w-0 flex-1 ui-medium truncate">{s.cvName}</div>
          <TextButton icon={canPreview(s.cvName ?? "") ? Eye : Download} onClick={() => openFile(cvPath, s.cvName ?? "CV.pdf").catch((e) => toast.show(e.message))}>
            {canPreview(s.cvName ?? "") ? t("Open CV") : t("Download CV")}
          </TextButton>
        </div>
      ) : (
        <p className="ui-muted">{t("No CV uploaded yet.")}</p>
      )}
    </section>
  );
}
