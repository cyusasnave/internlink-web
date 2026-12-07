"use client";

import { useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import type { CompanyProfile } from "@/lib/types";
import { InternshipForm } from "@/components/company";
import { Page } from "@/components/shell";
import { Skeleton, Tip } from "@/components/ui";

export default function NewInternship() {
  const { t } = useI18n();
  const { data } = useApi<CompanyProfile>("/api/company/profile");
  return (
    <Page title={t("Post an internship")}>
      {!data ? (
        <Skeleton height={400} />
      ) : data.verificationStatus !== "VERIFIED" ? (
        <Tip info>{t("The internship office has not verified your company yet. You can post internships once it does.")}</Tip>
      ) : (
        <InternshipForm />
      )}
    </Page>
  );
}
