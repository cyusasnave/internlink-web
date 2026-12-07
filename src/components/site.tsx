"use client";

import Link from "next/link";
import { Menu, Megaphone, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { api } from "@/lib/api";
import { homePath, useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import type { Announcement } from "@/lib/types";
import { AudioGuide, LanguageSwitch, ThemeToggle } from "./shell";
import { Button, ICON, Logo } from "./ui";

export function AnnouncementBar() {
  const [item, setItem] = useState<Announcement | null>(null);
  useEffect(() => {
    api.get<Announcement[]>("/api/announcements/public").then((a) => setItem(a[0] ?? null)).catch(() => {});
  }, []);
  if (!item) return null;
  return (
    <div className="ui-announce">
      <Megaphone {...ICON} />
      <span>{item.title}</span>
    </div>
  );
}

export function TopNav() {
  const { t } = useI18n();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const links = [
    { href: "/internships", label: t("Find internships") },
    { href: "/#students", label: t("For students") },
    { href: "/#companies", label: t("For companies") },
    { href: "/#how", label: t("How it works") },
  ];
  return (
    <header className="ui-nav">
      <div className="ui-wrap ui-nav-in">
        <Logo />
        <nav className="ui-nav-links" aria-label={t("Main")}>
          {links.map((l) => (
            <Link key={l.href} href={l.href}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="ui-nav-actions">
          <AudioGuide />
          <ThemeToggle />
          <LanguageSwitch />
          {user ? (
            <Button variant="primary" href={homePath(user.role)}>
              {t("Open my dashboard")}
            </Button>
          ) : (
            <>
              <Button href="/login">{t("Sign in")}</Button>
              <Button variant="primary" href="/register">
                {t("Create account")}
              </Button>
            </>
          )}
          <button type="button" className="ui-iconbtn ui-nav-menu" aria-label={t("Menu")} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            {open ? <X {...ICON} /> : <Menu {...ICON} />}
          </button>
        </div>
      </div>
      {open && (
        <div className="ui-wrap pb-4">
          <nav className="ui-menu" aria-label={t("Main")}>
            {links.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setOpen(false)}>
                {l.label}
              </Link>
            ))}
            {user ? (
              <Link href={homePath(user.role)}>{t("Open my dashboard")}</Link>
            ) : (
              <>
                <Link href="/login">{t("Sign in")}</Link>
                <Link href="/register">{t("Create account")}</Link>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}

export function Footer() {
  const { t } = useI18n();
  const cols: { title: string; links: { href: string; label: string }[] }[] = [
    {
      title: t("Students"),
      links: [
        { href: "/internships", label: t("Find internships") },
        { href: "/register?as=student", label: t("Create my profile") },
        { href: "/login", label: t("Sign in") },
      ],
    },
    {
      title: t("Companies"),
      links: [
        { href: "/register?as=company", label: t("Register your company") },
        { href: "/login", label: t("Post an internship") },
      ],
    },
    {
      title: t("School of ICT"),
      links: [
        { href: "/#how", label: t("How it works") },
        { href: "/about", label: t("How we designed it") },
        { href: "/login", label: t("Internship office sign in") },
      ],
    },
    {
      title: t("Help"),
      links: [
        { href: "/forgot-password", label: t("Forgot your password?") },
        { href: "mailto:internships@ur.ac.rw", label: "internships@ur.ac.rw" },
      ],
    },
  ];
  return (
    <footer className="lp-dark lp-footer ui-ondark">
      <div className="ui-wrap">
        <div className="lp-sub">
          <div>
            <Logo light />
            <p className="ui-body-l mt-4" style={{ color: "var(--grey-300)", maxWidth: 520 }}>
              {t("ICT internships for School of ICT students at the University of Rwanda.")}
            </p>
          </div>
          <Button variant="ondark" href="/register">
            {t("Create account")}
          </Button>
        </div>
        <div className="lp-cols">
          {cols.map((c) => (
            <div key={c.title} className="lp-col">
              <h3>{c.title}</h3>
              <ul>
                {c.links.map((l) => (
                  <li key={l.href + l.label}>
                    <Link href={l.href}>{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="lp-bottom">
          <div className="lp-legal">
            <span>© {new Date().getFullYear()} University of Rwanda, School of ICT</span>
            <Link href="/about">{t("A Human-Centred Design course project")}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="ui">
      <AnnouncementBar />
      <TopNav />
      <main id="main" data-readable>
        {children}
      </main>
      <Footer />
    </div>
  );
}

