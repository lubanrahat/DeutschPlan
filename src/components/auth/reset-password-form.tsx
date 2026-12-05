"use client";

import { useForm } from "@tanstack/react-form";
import { ArrowRight, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { Button, Input, Label } from "@/components/ui/primitives";
import { authClient } from "@/lib/auth-client";

export function ResetPasswordForm({ token }: { token: string }) {
  const router = useRouter();
  const [done, setDone] = useState(false);

  const form = useForm({
    defaultValues: { password: "", confirm: "" },
    onSubmit: async ({ value }) => {
      const { error } = await authClient.resetPassword({
        newPassword: value.password,
        token,
      });
      if (error) {
        toast.error(error.message ?? "Could not reset your password.");
        return;
      }
      setDone(true);
      setTimeout(() => {
        router.push("/login");
        router.refresh();
      }, 1600);
    },
  });

  if (!token) {
    return (
      <div className="text-center">
        <h2 className="text-lg font-semibold">Reset link incomplete</h2>
        <p className="mt-2 text-sm text-muted">
          This page needs a valid token from your reset email.
        </p>
        <Button asChild className="mt-5">
          <Link href="/forgot-password">Request a new link</Link>
        </Button>
      </div>
    );
  }

  if (done) {
    return (
      <div className="text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[var(--success-soft)] text-[var(--success)]">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <h2 className="mt-5 text-lg font-semibold">Password updated</h2>
        <p className="mt-2 text-sm text-muted">
          Taking you to sign in with your new password…
        </p>
      </div>
    );
  }

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        event.stopPropagation();
        void form.handleSubmit();
      }}
    >
      <form.Field
        name="password"
        validators={{ onChange: z.string().min(8, "Use at least 8 characters.") }}
      >
        {(field) => (
          <div>
            <Label htmlFor={field.name}>New password</Label>
            <Input
              id={field.name}
              name={field.name}
              type="password"
              autoComplete="new-password"
              placeholder="At least 8 characters"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(event) => field.handleChange(event.target.value)}
            />
            {field.state.meta.errors.length ? (
              <p className="mt-1 text-xs text-[var(--danger)]">
                {String(field.state.meta.errors[0]?.message ?? field.state.meta.errors[0])}
              </p>
            ) : null}
          </div>
        )}
      </form.Field>
      <form.Field
        name="confirm"
        validators={{
          onChangeListenTo: ["password"],
          onChange: ({ value, fieldApi }) => {
            if (value !== fieldApi.form.getFieldValue("password")) {
              return "Passwords do not match.";
            }
            return undefined;
          },
        }}
      >
        {(field) => (
          <div>
            <Label htmlFor={field.name}>Confirm password</Label>
            <Input
              id={field.name}
              name={field.name}
              type="password"
              autoComplete="new-password"
              placeholder="Repeat your password"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(event) => field.handleChange(event.target.value)}
            />
            {field.state.meta.errors.length ? (
              <p className="mt-1 text-xs text-[var(--danger)]">
                {String(field.state.meta.errors[0])}
              </p>
            ) : null}
          </div>
        )}
      </form.Field>
      <form.Subscribe selector={(state) => state.isSubmitting}>
        {(isSubmitting) => (
          <Button type="submit" className="w-full" size="lg" loading={isSubmitting}>
            Update password
            <ArrowRight />
          </Button>
        )}
      </form.Subscribe>
      <p className="text-center text-sm text-muted">
        <Link href="/login" className="font-medium text-primary hover:underline">
          Back to sign in
        </Link>
      </p>
    </form>
  );
}
