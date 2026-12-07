"use client";

import { Megaphone, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n";
import type { Announcement } from "@/lib/types";
import { ICON, Tip } from "./ui";

const KEY = "internlink.dismissed";

function readDismissed(): number[] {
  try {
    const v = JSON.parse(window.localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((n) => typeof n === "number") : [];
  } catch {
    return [];
  }
}

/** Announcements from the internship office. Each one can be dismissed; the choice is remembered on this device. */
export function Announcements({ items }: { items: Announcement[] }) {
  const { t } = useI18n();
  const [dismissed, setDismissed] = useState<number[] | null>(null);

  useEffect(() => setDismissed(readDismissed()), []);

  if (!dismissed) return null;
  const shown = items.filter((a) => !dismissed.includes(a.id));
  if (shown.length === 0) return null;

  const dismiss = (id: number) => {
    const next = [...dismissed, id];
    setDismissed(next);
    try {
      window.localStorage.setItem(KEY, JSON.stringify(next.slice(-50)));
    } catch {
      // Private mode: it still hides for this visit.
    }
  };

  return (
    <>
      {shown.map((a) => (
        <Tip
          key={a.id}
          info
          icon={Megaphone}
          action={
            <button type="button" className="ui-iconbtn ui-tip-close" aria-label={t("Dismiss")} title={t("Dismiss")} onClick={() => dismiss(a.id)}>
              <X {...ICON} />
            </button>
          }
        >
          <span className="ui-medium">{a.title}</span>
          {a.body && <span className="ui-soft"> {a.body}</span>}
        </Tip>
      ))}
    </>
  );
}
