"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import type { Page as PageT, VerificationStatus } from "@/lib/types";
import { Button, Input, Tip } from "./ui";

export function Pager<T>({ page, onPage }: { page: PageT<T> | null; onPage: (n: number) => void }) {
  const { t } = useI18n();
  if (!page || page.totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-between gap-4 flex-wrap">
      <span className="ui-muted">{t("Page {n} of {total}", { n: page.page + 1, total: page.totalPages })}</span>
      <div className="flex gap-2">
        <Button small icon={ChevronLeft} disabled={page.page === 0} onClick={() => onPage(page.page - 1)}>
          {t("Previous")}
        </Button>
        <Button small icon={ChevronRight} disabled={page.page + 1 >= page.totalPages} onClick={() => onPage(page.page + 1)}>
          {t("Next")}
        </Button>
      </div>
    </div>
  );
}

export function SearchBox({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  return <Input type="search" aria-label={label} placeholder={label} value={value} onChange={(e) => onChange(e.target.value)} />;
}

export function VerificationChip({ status }: { status: VerificationStatus }) {
  const { t } = useI18n();
  const cls = status === "VERIFIED" ? "ui-status-accepted" : status === "REJECTED" ? "ui-status-declined" : "ui-status-submitted";
  const label = status === "VERIFIED" ? t("Verified") : status === "REJECTED" ? t("Not verified") : t("Waiting");
  return <span className={`ui-status ${cls}`}>{label}</span>;
}

export function AdminOnly({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { t } = useI18n();
  if (user?.role !== "SUPER_ADMIN") return <Tip info>{t("Only super admins can open this page.")}</Tip>;
  return <>{children}</>;
}


