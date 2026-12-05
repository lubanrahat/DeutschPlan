"use client";

import { AlertCircle, ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/primitives";
import { authClient } from "@/lib/auth-client";

export function VerifyEmailClient({ token }: { token: string }) {
  const [status, setStatus] = useState<"loading" | "success" | "error">(
    token ? "loading" : "error",
  );
  const [message, setMessage] = useState(
    token ? "" : "This verification link is missing its token.",
  );

  useEffect(() => {
    if (!token) return;
    let active = true;
    authClient
      .verifyEmail({ query: { token } })
      .then(({ error }) => {
        if (!active) return;
        if (error) {
          setStatus("error");
          setMessage(error.message ?? "This link may have expired.");
        } else {
          setStatus("success");
          setMessage("Your email is verified. You can start learning.");
        }
      })
      .catch(() => {
        if (!active) return;
        setStatus("error");
        setMessage("We could not verify this link.");
      });
    return () => {
      active = false;
    };
  }, [token]);

  return (
    <div className="text-center">
      <div
        className={`mx-auto grid h-14 w-14 place-items-center rounded-2xl ${
          status === "success"
            ? "bg-[var(--success-soft)] text-[var(--success)]"
            : status === "error"
              ? "bg-[var(--danger-soft)] text-[var(--danger)]"
              : "bg-[var(--primary-soft)] text-[var(--primary)]"
        }`}
      >
        {status === "loading" ? (
          <Loader2 className="h-6 w-6 animate-spin" />
        ) : status === "success" ? (
          <CheckCircle2 className="h-6 w-6" />
        ) : (
          <AlertCircle className="h-6 w-6" />
        )}
      </div>
      <h2 className="mt-5 text-lg font-semibold">
        {status === "loading"
          ? "Verifying your email…"
          : status === "success"
            ? "Email verified"
            : "Verification failed"}
      </h2>
      {message ? (
        <p className="mt-2 text-sm leading-relaxed text-muted">{message}</p>
      ) : null}
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Button asChild>
          <Link href="/dashboard">
            Go to dashboard <ArrowRight />
          </Link>
        </Button>
        {status === "error" ? (
          <Button asChild variant="secondary">
            <Link href="/login">Back to sign in</Link>
          </Button>
        ) : null}
      </div>
    </div>
  );
}
