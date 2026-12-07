"use client";

import { Download } from "lucide-react";
import { useState } from "react";
import { openFile } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { useToast } from "@/lib/toast";
import { Page } from "@/components/shell";
import { Button } from "@/components/ui";

const REPORTS = [
  { kind: "placements", title: "Placements", text: "Every accepted student, with the company and internship." },
  { kind: "applications", title: "All applications", text: "Every application with its current status and dates." },
  { kind: "students", title: "Students", text: "Profiles, departments, skills and whether a CV is uploaded." },
  { kind: "companies", title: "Companies", text: "Contacts, industries and verification status." },
  { kind: "internships", title: "Internships", text: "Every internship posted, with places and number of applications." },
];

export default function ManageReports() {
  const { t } = useI18n();
  const toast = useToast();
  const [busy, setBusy] = useState<string | null>(null);

  const download = async (kind: string) => {
    setBusy(kind);
    const date = new Date().toISOString().slice(0, 10);
    try {
      await openFile(`/api/manage/export/${kind}.csv`, `internlink-${kind}-${date}.csv`, true);
    } catch (e) {
      toast.show(e instanceof Error ? e.message : t("Something went wrong. Try again."));
    } finally {
      setBusy(null);
    }
  };

  return (
    <Page title={t("Reports")}>
      <p className="ui-soft max-w-prose">{t("Download a spreadsheet (CSV) that opens in Excel or Google Sheets.")}</p>
      <div className="ui-grid-2">
        {REPORTS.map((r) => (
          <section key={r.kind} className="ui-card ui-pad flex flex-col gap-3">
            <h2 className="ui-heading-s">{t(r.title)}</h2>
            <p className="ui-soft flex-1">{t(r.text)}</p>
            <div>
              <Button icon={Download} loading={busy === r.kind} onClick={() => download(r.kind)}>
                {t("Download CSV")}
              </Button>
            </div>
          </section>
        ))}
      </div>
    </Page>
  );
}
