"use client";

import { useParams } from "next/navigation";
import { useI18n } from "@/lib/i18n";
import { InternshipDetailView } from "@/components/internships";
import { Page } from "@/components/shell";

export default function StudentInternship() {
  const { t } = useI18n();
  const { id } = useParams<{ id: string }>();
  return (
    <Page title={t("Internship")}>
      <InternshipDetailView id={id} backHref="/student/internships" applicationsBase="/student/applications" />
    </Page>
  );
}
