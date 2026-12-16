"use client";

import {
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Eye,
  MapPin,
  Send,
  ShieldCheck,
  Star,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { fmtNumber } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import type { InternshipSummary, Page, PublicStats } from "@/lib/types";
import { HELP_EMAIL } from "@/components/shell";
import { PublicLayout } from "@/components/site";
import {
  Button,
  ICON,
  InternshipCard,
  StaticChip,
  StatusChip,
} from "@/components/ui";

/** A photo that fills its frame (the frame is a design-system .ui-photo box). */
function Photo({ src, alt, pos, sizes = "(max-width: 900px) 100vw, 640px", priority }: { src: string; alt: string; pos: string; sizes?: string; priority?: boolean }) {
  return <Image src={src} alt={alt} fill sizes={sizes} priority={priority} quality={82} style={{ objectFit: "cover", objectPosition: pos }} />;
}

/** The sample student's photo, used in the illustrative cards. */
function AvatarPhoto({ size = 40 }: { size?: number }) {
  return (
    <Image
      src="/images/landing/avatar-aline.jpg"
      alt=""
      width={size}
      height={size}
      className={size === 56 ? "ui-avatar ui-avatar-56" : "ui-avatar"}
      style={{ objectFit: "cover" }}
    />
  );
}

export default function Landing() {
  const { t, locale } = useI18n();
  const [stats, setStats] = useState<PublicStats | null>(null);
  const [latest, setLatest] = useState<InternshipSummary[]>([]);

  useEffect(() => {
    api
      .get<PublicStats>("/api/stats/public")
      .then(setStats)
      .catch(() => {});
    api
      .get<Page<InternshipSummary>>("/api/internships?size=3")
      .then((p) => setLatest(p.content))
      .catch(() => {});
  }, []);

  const studentChecks = [
    t("One profile and CV for every application"),
    t("Apply to many companies at once"),
    t("See every status in one place"),
  ];
  const companyChecks = [
    t("Post ICT internships in minutes"),
    t("Shortlist, interview and decide in one list"),
    t("Talk to applicants without sharing phone numbers"),
  ];
  const steps = [
    {
      title: t("Build your profile"),
      text: t(
        "Four short steps: personal details, studies, skills and your CV.",
      ),
    },
    {
      title: t("Add to my list"),
      text: t("Browse ICT internships and add the ones you like to My list."),
    },
    {
      title: t("Review and send"),
      text: t(
        "Send all your applications at once. Your profile and CV go with each one.",
      ),
    },
    {
      title: t("Follow every status"),
      text: t(
        "See when a company reviews, invites you to interview or decides.",
      ),
    },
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
            {t(
              "UR InternLink connects School of ICT students at the University of Rwanda with companies offering ICT internships. Apply to many at once and follow every status in one place.",
            )}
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
            <div className="ui-photo ui-photo-green">
              <Photo
                src="/images/landing/hero-student.jpg"
                alt={t("A smiling student working on a laptop")}
                pos="55% 30%"
                sizes="(max-width: 640px) 100vw, 720px"
                priority
              />
              <div className="lp-chiprow" aria-hidden>
                {["Software", "Data Science", "Networking", "UI Design"].map((c) => (
                  <span key={c} className="ui-chip ui-chip-white ui-chip-static">
                    {c}
                  </span>
                ))}
              </div>
            </div>
            <div className="lp-float lp-float-l" aria-hidden>
              <div className="flex items-center gap-3">
                <AvatarPhoto />
                <div>
                  <div className="ui-heading-s">Aline M.</div>
                  <div className="ui-muted">{t("Computer Science, Year 3")}</div>
                </div>
              </div>
              <span className="ui-chip ui-chip-success ui-chip-static" style={{ alignSelf: "flex-start" }}>
                <CheckCircle2 {...ICON} />
                {t("Profile 100% complete")}
              </span>
            </div>
            <div className="lp-float lp-float-r" aria-hidden>
              <div className="ui-heading-s">{t("Software Engineering Intern")}</div>
              <div className="ui-muted">Inzira Systems, Kigali</div>
              <div>
                <span className="ui-status ui-status-interview">
                  <Calendar {...ICON} />
                  {t("Interview on 12 Nov")}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {stats && (
        <section className="lp-section lp-grey" aria-label={t("UR InternLink in numbers")} style={{ paddingTop: 96, paddingBottom: 96 }}>
          <div className="ui-wrap">
            <div className="lp-stats">
              <div className="ui-photo">
                <Photo src="/images/landing/stats-campus.jpg" alt={t("Students walking together on campus")} pos="50% 40%" sizes="(max-width: 900px) 100vw, 720px" />
              </div>
              <div className="lp-stats-panel">
                {(
                  [
                    [stats.students, t("students")],
                    [stats.companies, t("verified companies")],
                    [stats.openInternships, t("open internships")],
                    [stats.placements, t("students placed")],
                  ] as const
                ).map(([n, label]) => (
                  <div key={label}>
                    <div className="lp-stat-num">{fmtNumber(n, locale)}</div>
                    <div className="lp-stat-label">{label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="lp-section" id="students">
        <div className="ui-wrap">
          <h2 className="ui-display-l lp-title">{t("One platform for ICT students, companies and UR")}</h2>
          <p className="lp-lead ui-body-l">{t("ICT students apply, companies hire, and the School of ICT follows every placement.")}</p>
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
              <div className="lp-feature-art lp-photo-art">
                <div className="ui-photo">
                  <Photo src="/images/landing/feature-student.jpg" alt={t("A student smiling at his phone beside a laptop")} pos="60% 30%" />
                </div>
                <div className="lp-photo-card" style={{ maxWidth: 360 }} aria-hidden>
                  <div className="ui-card ui-pad flex flex-col" style={{ gap: 12 }}>
                    <div className="flex items-center gap-3">
                      <AvatarPhoto />
                      <div>
                        <div className="ui-heading-s">Aline M.</div>
                        <div className="ui-muted">{t("Software Engineering Intern")}</div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <span className="ui-muted">Inzira Systems</span>
                      <StatusChip status="INTERVIEW" />
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar {...ICON} />
                      <span>{t("Interview on 12 Nov, 10:00")}</span>
                    </div>
                  </div>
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
              <div className="lp-feature-art lp-photo-art">
                <div className="ui-photo">
                  <Photo src="/images/landing/feature-company.jpg" alt={t("A recruiter interviewing a candidate at a desk")} pos="50% 35%" />
                </div>
                <div className="lp-photo-card" style={{ maxWidth: 380 }} aria-hidden>
                  <article className="ui-icard">
                    <div className="ui-icard-top">
                      <AvatarPhoto size={56} />
                      <div style={{ minWidth: 0 }}>
                        <h4 className="ui-icard-title">Aline Mukamana</h4>
                        <div className="ui-muted">{t("Computer Science, Year 3")}</div>
                      </div>
                      <span className="ui-star is-on">
                        <Star {...ICON} />
                      </span>
                    </div>
                    <div className="ui-chips">
                      <StaticChip>Python</StaticChip>
                      <StaticChip>React</StaticChip>
                      <StaticChip>SQL</StaticChip>
                      <StaticChip>+2</StaticChip>
                    </div>
                    <div className="ui-meta">
                      <span>
                        <MapPin {...ICON} />
                        Kicukiro
                      </span>
                      <span>
                        <ShieldCheck {...ICON} />
                        {t("Verified UR student")}
                      </span>
                    </div>
                  </article>
                </div>
              </div>
            </div>

            <div className="lp-feature" id="school">
              <div className="lp-feature-text">
                <span className="ui-tag">{t("For the School of ICT")}</span>
                <h3 className="ui-heading-l">{t("Follow every placement in one place")}</h3>
                <ul className="ui-checks">
                  {[t("Verify companies before they post"), t("See every application and placement"), t("Export placement reports")].map((c) => (
                    <li key={c} className="ui-check">
                      <Check {...ICON} />
                      {c}
                    </li>
                  ))}
                </ul>
                <a className="ui-link" href={`mailto:${HELP_EMAIL}`}>
                  {t("Contact the internship office")}
                  <span className="ui-link-chev">
                    <ArrowRight {...ICON} />
                  </span>
                </a>
              </div>
              <div className="lp-feature-art lp-photo-art">
                <div className="ui-photo">
                  <Photo src="/images/landing/feature-office.jpg" alt={t("An adviser and a student reviewing work on a laptop")} pos="55% 40%" />
                </div>
                <div className="lp-photo-card" style={{ maxWidth: 380 }} aria-hidden>
                  <div className="ui-card ui-pad flex flex-col gap-4">
                    <div className="ui-heading-s">{t("Placements by department")}</div>
                    {(
                      [
                        ["Computer Science", 18, 100],
                        ["Information Systems", 11, 61],
                        ["Information Technology", 8, 44],
                        ["Computer Engineering", 4, 22],
                      ] as const
                    ).map(([dept, n, w]) => (
                      <div key={dept} className="lp-bar-row">
                        <span>{t(dept)}</span>
                        <span className="lp-bar" style={{ width: `${w}%` }} />
                        <span className="ui-medium" style={{ textAlign: "right" }}>
                          {n}
                        </span>
                      </div>
                    ))}
                  </div>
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
                <span className="lp-step-num">
                  {String(i + 1).padStart(2, "0")}
                </span>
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
            <h2 className="ui-display-l lp-title">
              {t("Latest ICT internships")}
            </h2>
            <div className="ui-grid-3" style={{ marginTop: 64 }}>
              {latest.map((i) => (
                <InternshipCard
                  key={i.id}
                  internship={i}
                  href={`/internships/${i.id}`}
                />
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
        <div className="ui-wrap">
          <div className="lp-cta">
            <div className="lp-cta-text">
              <h2 className="ui-display-l">{t("Ready for your ICT internship?")}</h2>
              <p className="ui-body-l ui-soft">{t("Create your profile once. Send it to as many companies as you like.")}</p>
              <div className="flex gap-4 flex-wrap items-center">
                <Button variant="primary" href="/register?as=student" icon={Send}>
                  {t("Create my profile")}
                </Button>
                <Link className="ui-link" href="/register?as=company">
                  {t("Register your company")}
                  <span className="ui-link-chev">
                    <ArrowRight {...ICON} />
                  </span>
                </Link>
              </div>
            </div>
            <div className="lp-cta-cards lp-photo-art lp-photo-art-end">
              <div className="ui-photo">
                <Photo src="/images/landing/cta-team.jpg" alt={t("Two young colleagues celebrating at work with laptops")} pos="70% 40%" />
              </div>
              {latest[0] && (
                <div className="lp-photo-card" style={{ maxWidth: 360 }}>
                  <InternshipCard internship={latest[0]} href={`/internships/${latest[0].id}`} />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
