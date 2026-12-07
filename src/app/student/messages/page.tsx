"use client";

import { Suspense } from "react";
import { useI18n } from "@/lib/i18n";
import { MessagesView } from "@/components/messages";
import { Page } from "@/components/shell";
import { Loading } from "@/components/ui";

export default function StudentMessages() {
  const { t } = useI18n();
  return (
    <Page title={t("Messages")}>
      <Suspense fallback={<Loading />}>
        <MessagesView />
      </Suspense>
    </Page>
  );
}
