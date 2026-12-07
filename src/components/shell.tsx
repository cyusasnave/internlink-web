"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Bell,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  FileText,
  Globe,
  GraduationCap,
  HelpCircle,
  Home,
  ListChecks,
  LogOut,
  Megaphone,
  Moon,
  MessageSquare,
  ScrollText,
  Search,
  Send,
  Settings,
  Sun,
  Undo2,
  User,
  Users,
  Volume2,
  WifiOff,
  VolumeX,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { api } from "@/lib/api";
import { homePath, useAuth } from "@/lib/auth";
import { fmtDateTime, fmtRelative } from "@/lib/format";
import { useI18n, type Locale } from "@/lib/i18n";
import { useLive } from "@/lib/live";
import { useTheme } from "@/lib/theme";
import type { ApplicationStatus, Notification, Role } from "@/lib/types";
import { Avatar, cx, ICON, Loading, Logo, statusLabel } from "./ui";

// ---------- "My list" count shared by the sidebar and student pages ----------

let listCount = 0;
const listeners = new Set<() => void>();
export function setListCount(n: number) {
  listCount = n;
  listeners.forEach((l) => l());
}
function useListCount() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => listCount,
    () => 0,
  );
}

// ---------- navigation ----------

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  badge?: "list" | "messages";
  exact?: boolean;
}

function navFor(role: Role): NavItem[] {
  switch (role) {
    case "STUDENT":
      return [
        { href: "/student", label: "Home", icon: Home, exact: true },
        { href: "/student/internships", label: "Find internships", icon: Search },
        { href: "/student/list", label: "My list", icon: ListChecks, badge: "list" },
        { href: "/student/applications", label: "My applications", icon: Send },
        { href: "/student/messages", label: "Messages", icon: MessageSquare, badge: "messages" },
        { href: "/student/profile", label: "Profile", icon: User },
        { href: "/student/settings", label: "Settings", icon: Settings },
      ];
    case "COMPANY":
      return [
        { href: "/company", label: "Home", icon: Home, exact: true },
        { href: "/company/internships", label: "Internships", icon: Briefcase },
        { href: "/company/applications", label: "Applicants", icon: Users },
        { href: "/company/messages", label: "Messages", icon: MessageSquare, badge: "messages" },
        { href: "/company/profile", label: "Company profile", icon: Building2 },
        { href: "/company/settings", label: "Settings", icon: Settings },
      ];
    case "COORDINATOR":
      return [
        { href: "/manage", label: "Dashboard", icon: Home, exact: true },
        { href: "/manage/companies", label: "Companies", icon: Building2 },
        { href: "/manage/students", label: "Students", icon: GraduationCap },
        { href: "/manage/internships", label: "Internships", icon: Briefcase },
        { href: "/manage/applications", label: "Applications", icon: Send },
        { href: "/manage/announcements", label: "Announcements", icon: Megaphone },
        { href: "/manage/reports", label: "Reports", icon: BarChart3 },
      ];
    case "SUPER_ADMIN":
      return [
        { href: "/manage", label: "Dashboard", icon: Home, exact: true },
        { href: "/manage/users", label: "Users", icon: Users },
        { href: "/manage/companies", label: "Companies", icon: Building2 },
        { href: "/manage/students", label: "Students", icon: GraduationCap },
        { href: "/manage/applications", label: "Applications", icon: Send },
        { href: "/manage/announcements", label: "Announcements", icon: Megaphone },
        { href: "/manage/audit", label: "Audit log", icon: ScrollText },
      ];
  }
}

/** Up to five destinations for the phone tab bar (HIG: 3 to 5 peer sections, no "More"). */
function tabsFor(role: Role): NavItem[] {
  const all = navFor(role);
  const pick = (hrefs: string[]) => hrefs.map((h) => all.find((i) => i.href === h)!).filter(Boolean);
  switch (role) {
    case "STUDENT":
      return pick(["/student", "/student/internships", "/student/list", "/student/applications", "/student/messages"]);
    case "COMPANY":
      return pick(["/company", "/company/internships", "/company/applications", "/company/messages", "/company/profile"]);
    case "COORDINATOR":
      return pick(["/manage", "/manage/companies", "/manage/students", "/manage/applications", "/manage/announcements"]);
    case "SUPER_ADMIN":
      return pick(["/manage", "/manage/users", "/manage/companies", "/manage/students", "/manage/applications"]);
  }
}

const SHORT_LABEL: Record<string, string> = {
  Dashboard: "Home",
  "Find internships": "Find",
  "My applications": "Applications",
  "Company profile": "Profile",
  Announcements: "News",
};

export const HELP_EMAIL = "internships@ur.ac.rw";

/** Shown while the device has no connection, so a failed load is not mistaken for an empty list. */
function OfflineBanner() {
  const { t } = useI18n();
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);
  if (!offline) return null;
  return (
    <div className="ui-offline" role="status">
      <WifiOff {...ICON} style={{ width: 18, height: 18, display: "inline", marginRight: 8, verticalAlign: "-3px" }} />
      {t("You are offline. Pages will load again when you reconnect.")}
    </div>
  );
}

export function roleLabel(role: Role) {
  switch (role) {
    case "STUDENT":
      return "Student";
    case "COMPANY":
      return "Company";
    case "COORDINATOR":
      return "Internship office";
    case "SUPER_ADMIN":
      return "Super admin";
  }
}

/** Sidebar + content for a signed-in role. Redirects people who should not be here. */
export function AppShell({ roles, children }: { roles: Role[]; children: ReactNode }) {
  const { user, loading, logout } = useAuth();
  const { t } = useI18n();
  const { unreadMessages, unreadNotifications } = useLive();
  const router = useRouter();
  const pathname = usePathname();
  const count = useListCount();

  // "(3) UR InternLink" in the browser tab, so new messages show from another tab.
  useEffect(() => {
    const unread = unreadMessages + unreadNotifications;
    const base = document.title.replace(/^\(\d+\)\s/, "");
    document.title = unread > 0 ? `(${unread}) ${base}` : base;
  }, [unreadMessages, unreadNotifications, pathname]);

  const allowed = !!user && roles.includes(user.role);

  useEffect(() => {
    if (loading) return;
    if (!user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    else if (!roles.includes(user.role)) router.replace(homePath(user.role));
  }, [loading, user, roles, router, pathname]);

  useEffect(() => {
    if (user?.role === "STUDENT") {
      api.get<unknown[]>("/api/student/list").then((l) => setListCount(l.length)).catch(() => {});
    }
  }, [user]);

  if (loading || !allowed) {
    return (
      <div className="ui">
        <Loading />
      </div>
    );
  }

  const items = navFor(user.role);
  const settingsHref = user.role === "COORDINATOR" || user.role === "SUPER_ADMIN" ? "/manage/settings" : null;

  return (
    <div className="ui ui-app">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:p-3 focus:bg-white focus:z-50">
        {t("Skip to content")}
      </a>
      <aside className="ui-side">
        <Logo href={homePath(user.role)} />
        <nav className="ui-side-nav" aria-label={t("Main")}>
          {items.map((item) => {
            const active = item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(item.href + "/");
            const badge = item.badge === "list" ? count : item.badge === "messages" ? unreadMessages : 0;
            return (
              <Link key={item.href} href={item.href} className={cx("ui-side-item", active && "is-active")} aria-current={active ? "page" : undefined}>
                <item.icon {...ICON} />
                <span>{t(item.label)}</span>
                {badge > 0 && <span className="ui-badge">{badge}</span>}
              </Link>
            );
          })}
        </nav>
        <a className="ui-side-item" href={`mailto:${HELP_EMAIL}`} style={{ marginTop: "auto" }}>
          <HelpCircle {...ICON} />
          <span>{t("Get help")}</span>
        </a>
        <div className="ui-side-user" style={{ marginTop: 8 }}>
          <Avatar name={user.fullName} />
          <div style={{ minWidth: 0 }}>
            <div className="ui-medium">{user.fullName}</div>
            <div className="ui-muted">{t(roleLabel(user.role))}</div>
          </div>
          {settingsHref && (
            <Link className="ui-iconbtn" href={settingsHref} aria-label={t("Settings")}>
              <Settings {...ICON} />
            </Link>
          )}
          <button
            type="button"
            className="ui-iconbtn"
            aria-label={t("Log out")}
            onClick={() => {
              logout();
              router.replace("/login");
            }}
          >
            <LogOut {...ICON} />
          </button>
        </div>
      </aside>
      <main id="main" className="ui-main">
        <OfflineBanner />
        {children}
      </main>
      <nav className="ui-tabbar" aria-label={t("Main")}>
        {tabsFor(user.role).map((item) => {
          const active = item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(item.href + "/");
          const badge = item.badge === "list" ? count : item.badge === "messages" ? unreadMessages : 0;
          return (
            <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined}>
              <item.icon {...ICON} />
              <span>{t(SHORT_LABEL[item.label] ?? item.label)}</span>
              {badge > 0 && (
                <span className="ui-badge" aria-label={t("{n} new", { n: badge })}>
                  {badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

/** Page title bar with the audio guide, language switch and notifications, then the content. */
export function Page({ title, actions, children, back }: { title: string; actions?: ReactNode; children: ReactNode; back?: ReactNode }) {
  return (
    <>
      <div className="ui-top">
        <div className="ui-top-title">
          {back}
          <h1 className="ui-heading-l">{title}</h1>
        </div>
        {actions && <div className="ui-top-actions">{actions}</div>}
        <div className="ui-top-tools">
          <span className="ui-desktop-only">
            <AudioGuide />
            <ThemeToggle />
            <LanguageSwitch />
          </span>
          <NotificationsBell />
          <AccountMenu />
        </div>
      </div>
      <div className="ui-content" data-readable>
        {children}
      </div>
    </>
  );
}

/** Phones: one menu for profile, settings, language, read aloud, help and log out, so the top bar fits. */
function AccountMenu() {
  const { user, logout, setUser } = useAuth();
  const { t, locale, setLocale } = useI18n();
  const audio = useAudioGuide();
  const theme = useTheme();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  if (!user) return null;
  const base = user.role === "STUDENT" ? "/student" : user.role === "COMPANY" ? "/company" : "/manage";
  const next: Locale = locale === "en" ? "fr" : "en";
  const item = "flex items-center gap-3 w-full text-left px-3 rounded-lg hover:bg-grey-50";
  const go = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  return (
    <div className="relative ui-mobile-only" ref={box}>
      <button type="button" className="ui-iconbtn" aria-label={t("Account menu")} aria-expanded={open} aria-haspopup="menu" onClick={() => setOpen((o) => !o)}>
        <Avatar name={user.fullName} />
      </button>
      {open && (
        <div className="ui-notes-pop">
          <div className="ui-menu" role="menu" style={{ minWidth: 260 }}>
            <div className="px-3 py-2">
              <div className="ui-medium">{user.fullName}</div>
              <div className="ui-muted">{t(roleLabel(user.role))}</div>
            </div>
            {user.role !== "COORDINATOR" && user.role !== "SUPER_ADMIN" && (
              <button type="button" role="menuitem" className={item} style={{ minHeight: 44 }} onClick={() => go(`${base}/profile`)}>
                <User {...ICON} /> {t("Profile")}
              </button>
            )}
            <button type="button" role="menuitem" className={item} style={{ minHeight: 44 }} onClick={() => go(`${base}/settings`)}>
              <Settings {...ICON} /> {t("Settings")}
            </button>
            <button
              type="button"
              role="menuitem"
              className={item}
              style={{ minHeight: 44 }}
              onClick={() => {
                setLocale(next);
                api.patch<typeof user>("/api/account", { locale: next }).then(setUser).catch(() => {});
              }}
            >
              <Globe {...ICON} /> {next === "fr" ? "Français" : "English"}
            </button>
            <button
              type="button"
              role="menuitemcheckbox"
              aria-checked={theme.mode === "dark"}
              className={item}
              style={{ minHeight: 44 }}
              onClick={() => theme.setPref(theme.mode === "dark" ? "light" : "dark")}
            >
              {theme.mode === "dark" ? <Sun {...ICON} /> : <Moon {...ICON} />} {theme.mode === "dark" ? t("Light mode") : t("Dark mode")}
            </button>
            {audio.supported && (
              <button type="button" role="menuitem" className={item} style={{ minHeight: 44 }} onClick={() => { audio.toggle(); setOpen(false); }}>
                {audio.speaking ? <VolumeX {...ICON} /> : <Volume2 {...ICON} />} {audio.speaking ? t("Stop reading") : t("Read this page aloud")}
              </button>
            )}
            <a role="menuitem" className={item} style={{ minHeight: 44 }} href={`mailto:${HELP_EMAIL}`}>
              <HelpCircle {...ICON} /> {t("Get help")}
            </a>
            <button
              type="button"
              role="menuitem"
              className={item}
              style={{ minHeight: 44 }}
              onClick={() => {
                logout();
                router.replace("/login");
              }}
            >
              <LogOut {...ICON} /> {t("Log out")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ---------- audio guide ----------

/** Reads the page aloud with the browser's own voice, in the page's language. */
export function useAudioGuide() {
  const { locale } = useI18n();
  const [speaking, setSpeaking] = useState(false);
  const [supported, setSupported] = useState(false);
  const pathname = usePathname();

  useEffect(() => setSupported("speechSynthesis" in window), []);

  useEffect(() => {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setSpeaking(false);
  }, [pathname]);

  const toggle = useCallback(() => {
    const synth = window.speechSynthesis;
    if (speaking) {
      synth.cancel();
      setSpeaking(false);
      return;
    }
    const root = document.querySelector("[data-readable]") ?? document.querySelector("main");
    const heading = document.querySelector("h1")?.textContent ?? "";
    const text = `${heading}. ${(root as HTMLElement | null)?.innerText ?? ""}`.replace(/\s+/g, " ").slice(0, 6000);
    const u = new SpeechSynthesisUtterance(text);
    u.lang = locale === "fr" ? "fr-FR" : "en-GB";
    const voice = synth.getVoices().find((v) => v.lang.toLowerCase().startsWith(locale));
    if (voice) u.voice = voice;
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    synth.cancel();
    synth.speak(u);
    setSpeaking(true);
  }, [speaking, locale]);

  return { supported, speaking, toggle };
}

export function AudioGuide({ onDark }: { onDark?: boolean }) {
  const { t } = useI18n();
  const { supported, speaking, toggle } = useAudioGuide();
  if (!supported) return null;
  return (
    <button type="button" className={cx("ui-iconbtn", onDark && "text-white hover:bg-white/10")} aria-pressed={speaking} aria-label={speaking ? t("Stop reading") : t("Read this page aloud")} title={speaking ? t("Stop reading") : t("Read this page aloud")} onClick={toggle}>
      {speaking ? <VolumeX {...ICON} /> : <Volume2 {...ICON} />}
    </button>
  );
}

// ---------- language ----------

/** Light or dark, one tap. Settings also offers "Match device". */
export function ThemeToggle() {
  const { t } = useI18n();
  const { mode, setPref } = useTheme();
  const dark = mode === "dark";
  return (
    <button
      type="button"
      className="ui-iconbtn"
      aria-label={dark ? t("Use light mode") : t("Use dark mode")}
      title={dark ? t("Use light mode") : t("Use dark mode")}
      onClick={() => setPref(dark ? "light" : "dark")}
    >
      {dark ? <Sun {...ICON} /> : <Moon {...ICON} />}
    </button>
  );
}

export function LanguageSwitch() {
  const { locale, setLocale, t } = useI18n();
  const { user, setUser } = useAuth();
  const next: Locale = locale === "en" ? "fr" : "en";
  return (
    <button
      type="button"
      className="ui-iconbtn"
      aria-label={next === "fr" ? "Français" : "English"}
      title={t("Change language")}
      onClick={() => {
        setLocale(next);
        if (user) {
          api.patch<typeof user>("/api/account", { locale: next }).then(setUser).catch(() => {});
        }
      }}
    >
      {next.toUpperCase()}
    </button>
  );
}

// ---------- notifications ----------

export function useNotificationText() {
  const { t, locale } = useI18n();
  return useCallback(
    (n: Notification) => {
      const d = n.data ?? {};
      switch (n.type) {
        case "NEW_APPLICATION":
          return t("{student} applied for {internship}", { student: d.student ?? "", internship: d.internship ?? "" });
        case "STATUS_CHANGED":
          return t("{internship} at {company}: {status}", {
            internship: d.internship ?? "",
            company: d.company ?? "",
            status: t(statusLabel((d.status as ApplicationStatus) ?? "SUBMITTED")),
          });
        case "INTERVIEW_SCHEDULED":
          return t("Interview with {company} on {date}", { company: d.company ?? "", date: fmtDateTime(d.at, locale) });
        case "APPLICATION_WITHDRAWN":
          return t("{student} withdrew from {internship}", { student: d.student ?? "", internship: d.internship ?? "" });
        case "NEW_MESSAGE":
          return t("New message from {from} about {internship}", { from: d.from ?? "", internship: d.internship ?? "" });
        case "COMPANY_PENDING":
          return t("{company} is waiting for verification", { company: d.company ?? "" });
        case "COMPANY_VERIFIED":
          return t("{company} is verified. You can post internships.", { company: d.company ?? "" });
        case "COMPANY_REJECTED":
          return t("{company} could not be verified: {note}", { company: d.company ?? "", note: d.note ?? "" });
        default:
          return t("You have a new update");
      }
    },
    [t, locale],
  );
}

const NOTE_ICON: Record<string, LucideIcon> = {
  NEW_APPLICATION: FileText,
  STATUS_CHANGED: CheckCircle2,
  INTERVIEW_SCHEDULED: Calendar,
  APPLICATION_WITHDRAWN: Undo2,
  NEW_MESSAGE: MessageSquare,
  COMPANY_PENDING: Building2,
  COMPANY_VERIFIED: CheckCircle2,
  COMPANY_REJECTED: XCircle,
};

export function NotificationsBell() {
  const { t, locale } = useI18n();
  const { unreadNotifications, refreshCounts, on } = useLive();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Notification[] | null>(null);
  const text = useNotificationText();
  const router = useRouter();
  const box = useRef<HTMLDivElement>(null);

  const load = useCallback(() => {
    api.get<Notification[]>("/api/notifications").then(setItems).catch(() => setItems([]));
  }, []);

  useEffect(() => on("notification", (n) => setItems((all) => (all ? [n, ...all] : all))), [on]);

  useEffect(() => {
    if (!open) return;
    load();
    const close = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open, load]);

  const markAll = async () => {
    await api.post("/api/notifications/read-all").catch(() => {});
    setItems((all) => all?.map((n) => ({ ...n, read: true })) ?? null);
    refreshCounts();
  };

  const openNote = async (n: Notification) => {
    if (!n.read) {
      await api.post(`/api/notifications/${n.id}/read`).catch(() => {});
      refreshCounts();
    }
    setOpen(false);
    if (n.link) router.push(n.link);
  };

  return (
    <div className="relative" ref={box}>
      <button type="button" className="ui-iconbtn" aria-label={t("Notifications")} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <Bell {...ICON} />
        {unreadNotifications > 0 && <span className="ui-dot" aria-label={t("{n} unread", { n: unreadNotifications })} />}
      </button>
      {open && (
        <div className="ui-notes-pop">
          <div className="ui-notes">
            <div className="ui-notes-head">
              <span className="ui-heading-s">{t("Notifications")}</span>
              <button type="button" className="ui-textbtn" onClick={markAll}>
                <span>{t("Mark all as read")}</span>
              </button>
            </div>
            <div style={{ maxHeight: 420, overflowY: "auto" }}>
              {items === null && <Loading />}
              {items?.length === 0 && <div className="ui-note ui-muted">{t("Nothing new yet.")}</div>}
              {items?.map((n) => {
                const Icon = NOTE_ICON[n.type] ?? Bell;
                return (
                  <button key={n.id} type="button" className={cx("ui-note w-full text-left hover:bg-grey-50", !n.read && "is-unread")} onClick={() => openNote(n)}>
                    <Icon {...ICON} />
                    <div>
                      <div>{text(n)}</div>
                      <div className="ui-muted">{fmtRelative(n.createdAt, locale)}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
