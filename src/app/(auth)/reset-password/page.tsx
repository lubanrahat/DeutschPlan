import type { Metadata } from "next";

import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export const metadata: Metadata = { title: "Set a new password" };

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;

  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-primary">
        Almost there
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">
        Set a new password
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Choose a strong password you have not used before.
      </p>
      <div className="mt-7">
        <ResetPasswordForm token={token ?? ""} />
      </div>
    </div>
  );
}
