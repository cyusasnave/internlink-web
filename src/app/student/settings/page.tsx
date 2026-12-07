"use client";

import { useI18n } from "@/lib/i18n";
import { SettingsView } from "@/components/settings";
import { Page } from "@/components/shell";

export default function StudentSettings() {
  const { t } = useI18n();
  return (
    <Page title={t("Settings")}>
      <SettingsView />
    </Page>
  );
}
