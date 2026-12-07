"use client";

import { AppShell } from "@/components/shell";

export default function ManageLayout({ children }: { children: React.ReactNode }) {
  return <AppShell roles={["COORDINATOR", "SUPER_ADMIN"]}>{children}</AppShell>;
}
