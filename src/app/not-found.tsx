"use client";

import { Compass } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { PublicLayout } from "@/components/site";
import { Button, EmptyState } from "@/components/ui";

export default function NotFound() {
  const { t } = useI18n();
  return (
    <PublicLayout>
      <div className="ui-wrap" style={{ padding: "96px 0" }}>
        <EmptyState icon={Compass} title={t("This page does not exist")} text={t("Check the address, or start again from the home page.")} action={<Button variant="primary" href="/">{t("Go to the home page")}</Button>} />
      </div>
    </PublicLayout>
  );
}
