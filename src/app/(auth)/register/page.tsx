import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { RegisterForm } from "@/components/auth/register-form";
import { getSession } from "@/lib/auth-server";

export const metadata: Metadata = { title: "Create account" };

export default async function RegisterPage() {
  const session = await getSession();
  if (session) redirect("/dashboard");

  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-primary">
        Los geht&apos;s
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">
        Create your plan
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Free account, real data, no credit card.
      </p>
      <div className="mt-7">
        <RegisterForm
          googleEnabled={Boolean(process.env.GOOGLE_CLIENT_ID)}
          githubEnabled={Boolean(process.env.GITHUB_CLIENT_ID)}
        />
      </div>
    </div>
  );
}
