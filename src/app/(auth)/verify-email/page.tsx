import type { Metadata } from "next";

import { VerifyEmailClient } from "@/components/auth/verify-email-client";

export const metadata: Metadata = { title: "Verify email" };

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;

  return (
    <div>
      <p className="mb-6 text-[11px] font-semibold uppercase tracking-[0.22em] text-primary">
        Email verification
      </p>
      <VerifyEmailClient token={token ?? ""} />
    </div>
  );
}
