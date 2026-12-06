import { AlertCircle } from "lucide-react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { LoginForm } from "@/components/auth/login-form";
import { getSession } from "@/lib/auth-server";

export const metadata: Metadata = { title: "Sign in" };

const authErrorMessages: Record<string, string> = {
  account_not_linked:
    "An account with this email already exists but hasn't been verified yet. Sign in with your password first and confirm your email, then try this provider again.",
  email_not_verified:
    "This email isn't verified yet. Check your inbox for the verification link, or sign in with your password.",
  account_already_linked_to_different_user:
    "That provider account is already connected to a different DeutschPlan user.",
  access_denied: "Sign-in was cancelled at the provider.",
  state_mismatch:
    "Your sign-in session expired before the provider responded. Please try again.",
  please_restart_the_process:
    "Your sign-in session expired before the provider responded. Please try again.",
  oauth_provider_not_found:
    "That sign-in provider isn't configured on this deployment.",
  unable_to_get_user_info:
    "We couldn't read your profile from the provider. Please try again.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string | string[] }>;
}) {
  const session = await getSession();
  if (session) redirect("/dashboard");

  const { error } = await searchParams;
  const errorCode = typeof error === "string" ? error : undefined;
  const errorMessage = errorCode
    ? (authErrorMessages[errorCode] ??
      "We couldn't complete that sign-in. Please try again.")
    : null;

  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-primary">
        Willkommen zurück
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">Sign in</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Pick up exactly where you left off.
      </p>
      {errorMessage ? (
        <div
          role="alert"
          className="mt-5 flex gap-2 rounded-xl bg-[var(--danger-soft)] px-3 py-2.5 text-xs leading-relaxed text-[var(--danger)]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      ) : null}
      <div className="mt-7">
        <LoginForm
          googleEnabled={Boolean(process.env.GOOGLE_CLIENT_ID)}
          githubEnabled={Boolean(process.env.GITHUB_CLIENT_ID)}
        />
      </div>
    </div>
  );
}
