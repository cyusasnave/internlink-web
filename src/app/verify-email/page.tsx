"use client";

import { CheckCircle2 } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { homePath, useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { AuthLayout } from "@/components/auth-layout";
import { Button, ErrorNote, Loading, Tip } from "@/components/ui";

function Verify() {
  const { t } = useI18n();
  const { user, refresh } = useAuth();
  const token = useSearchParams().get("token") ?? "";
  const [state, setState] = useState<"working" | "done" | "error">("working");
  const [error, setError] = useState("");
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    if (!token) {
      setState("error");
      setError(t("This link is missing its code. Open the link from your email again."));
      return;
    }
    api
      .post("/api/auth/verify-email", { token })
      .then(() => {
        setState("done");
        void refresh();
      })
      .catch((e) => {
        setState("error");
        setError(e instanceof ApiError ? e.message : t("Something went wrong. Try again."));
      });
  }, [token, t, refresh]);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="ui-display-m">{t("Confirm your email")}</h1>
      {state === "working" && <Loading />}
      {state === "done" && <Tip icon={CheckCircle2}>{t("Your email is confirmed.")}</Tip>}
      {state === "error" && <ErrorNote message={error} />}
      <Button variant="primary" href={user ? homePath(user.role) : "/login"}>
        {user ? t("Open my dashboard") : t("Sign in")}
      </Button>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <AuthLayout>
      <Suspense>
        <Verify />
      </Suspense>
    </AuthLayout>
  );
}
