"use client";

import { useParams } from "next/navigation";
import { useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import type { InternshipDetail } from "@/lib/types";
import { InternshipForm, toRequest } from "@/components/company";
import { Page } from "@/components/shell";
import { ErrorNote, Skeleton } from "@/components/ui";

export default function EditInternship() {
  const { t } = useI18n();
  const { id } = useParams<{ id: string }>();
  const { data, error } = useApi<InternshipDetail>(`/api/company/internships/${id}`);
  return (
    <Page title={t("Edit internship")}>
      {error && <ErrorNote message={error.message} />}
      {!data ? <Skeleton height={400} /> : <InternshipForm id={data.summary.id} initial={toRequest(data)} />}
    </Page>
  );
}
