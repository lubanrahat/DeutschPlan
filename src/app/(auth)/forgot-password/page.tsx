import type { Metadata } from "next";

import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export const metadata: Metadata = { title: "Forgot password" };

export default function ForgotPasswordPage() {
  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-primary">
        Password help
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">
        Reset your password
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Enter the email on your account and we will send a secure reset link.
      </p>
      <div className="mt-7">
        <ForgotPasswordForm />
      </div>
    </div>
  );
}
