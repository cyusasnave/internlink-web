"use client";

import { ArrowRight, Calendar, Check, CheckCircle2, Eye, GraduationCap, MapPin, Send, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { fmtNumber } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import type { InternshipSummary, Page, PublicStats } from "@/lib/types";
import { PublicLayout } from "@/components/site";
import { Avatar, Button, ICON, InternshipCard, StaticChip, StatusChip } from "@/components/ui";

export default function Landing() {
  const { t, locale } = useI18n();
  const [stats, setStats] = useState<PublicStats | null>(null);
  const [latest, setLatest] = useState<InternshipSummary[]>([]);

  useEffect(() => {
    api.get<PublicStats>("/api/stats/public").then(setStats).catch(() => {});
    api.get<Page<InternshipSummary>>("/api/internships?size=3").then((p) => setLatest(p.content)).catch(() => {});
  }, []);

  const studentChecks = [t("One profile and CV for every application"), t("Apply to many companies at once"), t("See every status in one place")];
  const companyChecks = [t("Post ICT internships in minutes"), t("Shortlist, interview and decide in one list"), t("Talk to applicants without sharing phone numbers")];
  const steps = [
    { title: t("Build your profile"), text: t("Four short steps: personal details, studies, skills and your CV.") },
    { title: t("Add to my list"), text: t("Browse ICT internships and add the ones you like to My list.") },
    { title: t("Review and send"), text: t("Send all your applications at once. Your profile and CV go with each one.") },
    { title: t("Follow every status"), text: t("See when a company reviews, invites you to interview or decides.") },
  ];

  return (
    <PublicLayout>
      <section className="lp-hero">
        <div className="ui-wrap">
          <h1 className="ui-display-xl">
            {t("One profile.")}
            <br />
            <span className="ui-accent">{t("Every internship.")}</span>
          </h1>
          <p className="lp-hero-sub ui-body-l">
            {t("UR InternLink connects School of ICT students at the University of Rwanda with companies offering ICT internships. Apply to many at once and follow every status in one place.")}
          </p>
          <ul className="ui-checks ui-checks-row">
            {studentChecks.map((c) => (
              <li key={c} className="ui-check">
                <Check {...ICON} />
                {c}
              </li>
            ))}
          </ul>
          <div className="lp-hero-cta">
            <Button variant="primary" href="/register?as=student">
              {t("Create my profile")}
            </Button>
            <Link className="ui-link" href="/internships">
              {t("Browse internships")}
              <span className="ui-link-chev">
                <ArrowRight {...ICON} />
              </span>
            </Link>
          </div>
          <div className="lp-visual">
            <div className="ui-photo ui-photo-green" aria-hidden>
              <span className="ui-photo-label">
                <GraduationCap {...ICON} />
                {t("School of ICT, University of Rwanda")}
              </span>
              <svg className="ui-photo-shape" viewBox="0 0 400 260" fill="currentColor">
                <circle cx="200" cy="80" r="56" />
                <path d="M60 260c0-77 63-140 140-140s140 63 140 140z" />
              </svg>
              <div className="lp-chiprow">
                <StaticChip>Python</StaticChip>
                <StaticChip>React</StaticChip>
                <StaticChip>Networking</StaticChip>
                <StaticChip>SQL</StaticChip>
              </div>
            </div>
            <div className="lp-float lp-float-l">
              <span className="ui-muted">{t("Software Engineering Intern")}</span>
              <StatusChip status="INTERVIEW" />
              <span className="ui-meta">
                <span>
                  <Calendar {...ICON} />
                  {t("Interview on 12 Nov, 10:00")}
                </span>
              </span>
            </div>
            <div className="lp-float lp-float-r">
              <div className="flex items-center gap-3">
                <span className="ui-clogo ui-clogo-40">AD</span>
                <div>
                  <div className="ui-medium">{t("Data Analyst Intern")}</div>
                  <div className="ui-meta">
                    <span>
                      <MapPin {...ICON} />
                      Kicukiro
                    </span>
                  </div>
                </div>
              </div>
              <StatusChip status="ACCEPTED" />
            </div>
          </div>
        </div>
      </section>

      {stats && (
        <section className="lp-section lp-grey" aria-label={t("UR InternLink in numbers")} style={{ paddingTop: 72, paddingBottom: 72 }}>
          <div className="ui-wrap ui-grid-4">
            <div className="text-center">
              <div className="lp-stat-num">{fmtNumber(stats.students, locale)}</div>
              <div className="lp-stat-label ui-soft">{t("students")}</div>
            </div>
            <div className="text-center">
              <div className="lp-stat-num">{fmtNumber(stats.companies, locale)}</div>
              <div className="lp-stat-label ui-soft">{t("verified companies")}</div>
            </div>
            <div className="text-center">
              <div className="lp-stat-num">{fmtNumber(stats.openInternships, locale)}</div>
              <div className="lp-stat-label ui-soft">{t("open internships")}</div>
            </div>
            <div className="text-center">
              <div className="lp-stat-num">{fmtNumber(stats.placements, locale)}</div>
              <div className="lp-stat-label ui-soft">{t("students placed")}</div>
            </div>
          </div>
        </section>
      )}

      <section className="lp-section" id="students">
        <div className="ui-wrap">
          <h2 className="ui-display-l lp-title">{t("Built for students and companies")}</h2>
          <p className="lp-lead ui-body-l">{t("Students apply in a few taps. Companies find ICT interns who are ready to work. The internship office sees it all.")}</p>
          <div className="lp-features">
            <div className="lp-feature">
              <div className="lp-feature-text">
                <span className="ui-tag">{t("For students")}</span>
                <h3 className="ui-heading-l">{t("Apply to many companies with one profile")}</h3>
                <ul className="ui-checks">
                  {studentChecks.map((c) => (
                    <li key={c} className="ui-check">
                      <Check {...ICON} />
                      {c}
                    </li>
                  ))}
                </ul>
                <Link className="ui-link" href="/register?as=student">
                  {t("Create my profile")}
                  <span className="ui-link-chev">
                    <ArrowRight {...ICON} />
                  </span>
                </Link>
              </div>
              <div className="lp-feature-art">
                <div className="ui-card ui-pad flex flex-col gap-4">
                  <div className="ui-heading-s">{t("My applications")}</div>
                  {(
                    [
                      [t("Software Engineering Intern"), "INTERVIEW"],
                      [t("Data Analyst Intern"), "UNDER_REVIEW"],
                      [t("Network Support Intern"), "SUBMITTED"],
                    ] as const
                  ).map(([title, s]) => (
                    <div key={title} className="flex items-center justify-between gap-3 flex-wrap">
                      <span>{title}</span>
                      <StatusChip status={s} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="lp-feature" id="companies">
              <div className="lp-feature-text">
                <span className="ui-tag">{t("For companies")}</span>
                <h3 className="ui-heading-l">{t("Find ICT interns who are ready to start")}</h3>
                <ul className="ui-checks">
                  {companyChecks.map((c) => (
                    <li key={c} className="ui-check">
                      <Check {...ICON} />
                      {c}
                    </li>
                  ))}
                </ul>
                <Link className="ui-link" href="/register?as=company">
                  {t("Register your company")}
                  <span className="ui-link-chev">
                    <ArrowRight {...ICON} />
                  </span>
                </Link>
              </div>
              <div className="lp-feature-art">
                <article className="ui-icard">
                  <div className="ui-icard-top">
                    <Avatar name="Aline Mukamana" size={56} />
                    <div style={{ minWidth: 0 }}>
                      <h4 className="ui-icard-title">Aline Mukamana</h4>
                      <div className="ui-muted">{t("Computer Science, Year 3")}</div>
                    </div>
                  </div>
                  <div className="ui-chips">
                    <StaticChip>Python</StaticChip>
                    <StaticChip>React</StaticChip>
                    <StaticChip>SQL</StaticChip>
                  </div>
                  <div className="ui-meta">
                    <span>
                      <ShieldCheck {...ICON} />
                      {t("Verified UR student")}
                    </span>
                  </div>
                </article>
                <div className="ui-card ui-pad flex items-center gap-3">
                  <CheckCircle2 {...ICON} className="text-green-600" style={{ width: 24, height: 24 }} />
                  <span>{t("3 applications sent")}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="lp-section lp-grey" id="how">
        <div className="ui-wrap">
          <h2 className="ui-display-l lp-title">{t("How it works")}</h2>
          <ol className="lp-steps">
            {steps.map((s, i) => (
              <li key={s.title} className="lp-step">
                <span className="lp-step-num">{String(i + 1).padStart(2, "0")}</span>
                <span className="ui-heading-s">{s.title}</span>
                <span className="ui-soft">{s.text}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {latest.length > 0 && (
        <section className="lp-section">
          <div className="ui-wrap">
            <h2 className="ui-display-l lp-title">{t("Latest ICT internships")}</h2>
            <div className="ui-grid-3" style={{ marginTop: 64 }}>
              {latest.map((i) => (
                <InternshipCard key={i.id} internship={i} href={`/internships/${i.id}`} />
              ))}
            </div>
            <div className="lp-after">
              <Button variant="primary" href="/internships" icon={Eye}>
                {t("See all internships")}
              </Button>
            </div>
          </div>
        </section>
      )}

      <section className="lp-dark lp-section">
        <div className="ui-wrap text-center flex flex-col items-center gap-6">
          <h2 className="ui-display-l">{t("Ready for your ICT internship?")}</h2>
          <p className="ui-body-l" style={{ color: "var(--grey-300)", maxWidth: 640 }}>
            {t("Create your profile once. Send it to as many companies as you like.")}
          </p>
          <div className="flex gap-4 flex-wrap justify-center">
            <Button variant="ondark" href="/register?as=student" icon={Send}>
              {t("Create my profile")}
            </Button>
            <Link className="ui-link ui-link-ondark" href="/register?as=company">
              {t("Register your company")}
              <span className="ui-link-chev">
                <ArrowRight {...ICON} />
              </span>
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
