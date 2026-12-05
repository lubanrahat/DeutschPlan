import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { LoginForm } from "@/components/auth/login-form";
import { getSession } from "@/lib/auth-server";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage() {
  const session = await getSession();
  if (session) redirect("/dashboard");

  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-primary">
        Willkommen zurück
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">Sign in</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Pick up exactly where you left off.
      </p>
      <div className="mt-7">
        <LoginForm
          googleEnabled={Boolean(process.env.GOOGLE_CLIENT_ID)}
          githubEnabled={Boolean(process.env.GITHUB_CLIENT_ID)}
        />
      </div>
    </div>
  );
}
