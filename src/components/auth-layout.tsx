"use client";

import Image from "next/image";
import { Check } from "lucide-react";
import type { ReactNode } from "react";
import { useI18n } from "@/lib/i18n";
import { LanguageSwitch } from "./shell";
import { ICON, Logo } from "./ui";

export function AuthLayout({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  return (
    <div className="ui au" style={{ minHeight: "100vh" }}>
      <div className="au-form">
        <div className="flex items-center justify-between">
          <Logo />
          <LanguageSwitch />
        </div>
        <main id="main" className="au-col" data-readable>
          {children}
        </main>
      </div>
      <aside className="au-panel ui-ondark">
        <h2 className="ui-display-m">
          {t("One profile.")} <span style={{ fontStyle: "italic", color: "var(--green-300)" }}>{t("Every internship.")}</span>
        </h2>
        <ul className="ui-checks">
          {[t("One profile and CV for every application"), t("Apply to many companies at once"), t("See every status in one place")].map((c) => (
            <li key={c} className="ui-check">
              <Check {...ICON} />
              {c}
            </li>
          ))}
        </ul>
        <p style={{ color: "var(--grey-300)" }}>{t("For School of ICT students at the University of Rwanda and the companies that hire them.")}</p>
        <div className="ui-photo au-photo">
          <Image
            src="/images/landing/login-students.jpg"
            alt={t("Students studying together on the grass with laptops")}
            fill
            sizes="(max-width: 1024px) 0px, 560px"
            quality={82}
            style={{ objectFit: "cover", objectPosition: "50% 45%" }}
          />
        </div>
      </aside>
    </div>
  );
}
