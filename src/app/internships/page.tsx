"use client";

import { useI18n } from "@/lib/i18n";
import { InternshipBrowser } from "@/components/internships";
import { PublicLayout } from "@/components/site";

export default function PublicInternships() {
  const { t } = useI18n();
  return (
    <PublicLayout>
      <section className="lp-grey" style={{ padding: "48px 0 96px" }}>
        <div className="ui-wrap flex flex-col gap-8">
          <div className="flex flex-col gap-2">
            <h1 className="ui-display-m">{t("ICT internships")}</h1>
            <p className="ui-soft ui-body-l max-w-prose">{t("Open internships from verified companies. Add the ones you like to My list, then send them together.")}</p>
          </div>
          <InternshipBrowser base="/internships" />
        </div>
      </section>
    </PublicLayout>
  );
}
