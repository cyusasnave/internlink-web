"use client";

import { AppShell } from "@/components/shell";

export default function CompanyLayout({ children }: { children: React.ReactNode }) {
  return <AppShell roles={["COMPANY"]}>{children}</AppShell>;
}
