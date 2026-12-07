"use client";

import { useI18n } from "@/lib/i18n";
import { InternshipBrowser } from "@/components/internships";
import { Page } from "@/components/shell";

export default function StudentInternships() {
  const { t } = useI18n();
  return (
    <Page title={t("Find internships")}>
      <InternshipBrowser base="/student/internships" showSavedTab />
    </Page>
  );
}
