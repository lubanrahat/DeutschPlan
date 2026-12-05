"use client";

import { useForm } from "@tanstack/react-form";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { z } from "zod";

import { SocialButtons } from "@/components/auth/social-buttons";
import { Button, Input, Label, Select } from "@/components/ui/primitives";
import { authClient } from "@/lib/auth-client";

export function RegisterForm({
  googleEnabled,
  githubEnabled,
}: {
  googleEnabled: boolean;
  githubEnabled: boolean;
}) {
  const router = useRouter();
  const timezone =
    typeof Intl !== "undefined"
      ? Intl.DateTimeFormat().resolvedOptions().timeZone
      : "UTC";

  const form = useForm({
    defaultValues: {
      name: "",
      email: "",
      password: "",
      level: "A1" as "A1" | "A2" | "B1" | "B2" | "C1",
    },
    onSubmit: async ({ value }) => {
      const { error } = await authClient.signUp.email({
        name: value.name,
        email: value.email,
        password: value.password,
        level: value.level,
        timezone,
        callbackURL: "/dashboard",
      } as Parameters<typeof authClient.signUp.email>[0]);
      if (error) {
        toast.error(error.message ?? "Could not create your account.");
        return;
      }
      toast.success("Account created — welcome to DeutschPlan");
      router.push("/dashboard");
      router.refresh();
    },
  });

  return (
    <div className="space-y-5">
      <SocialButtons
        googleEnabled={googleEnabled}
        githubEnabled={githubEnabled}
      />
      <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.16em] text-muted">
        <span className="h-px flex-1 bg-[var(--card-border)]" />
        or email
        <span className="h-px flex-1 bg-[var(--card-border)]" />
      </div>
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          event.stopPropagation();
          void form.handleSubmit();
        }}
      >
        <form.Field
          name="name"
          validators={{ onChange: z.string().min(2, "Tell us your name.") }}
        >
          {(field) => (
            <div>
              <Label htmlFor={field.name}>Full name</Label>
              <Input
                id={field.name}
                name={field.name}
                autoComplete="name"
                placeholder="Anna Müller"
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
          name="email"
          validators={{ onChange: z.string().email("Enter a valid email.") }}
        >
          {(field) => (
            <div>
              <Label htmlFor={field.name}>Email</Label>
              <Input
                id={field.name}
                name={field.name}
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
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
        <div className="grid gap-4 sm:grid-cols-[1fr_150px]">
          <form.Field
            name="password"
            validators={{
              onChange: z.string().min(8, "Use at least 8 characters."),
            }}
          >
            {(field) => (
              <div>
                <Label htmlFor={field.name}>Password</Label>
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
          <form.Field name="level">
            {(field) => (
              <div>
                <Label htmlFor={field.name}>Your level</Label>
                <Select
                  id={field.name}
                  name={field.name}
                  value={field.state.value}
                  onChange={(event) =>
                    field.handleChange(
                      event.target.value as "A1" | "A2" | "B1" | "B2" | "C1",
                    )
                  }
                >
                  {["A1", "A2", "B1", "B2", "C1"].map((level) => (
                    <option key={level} value={level}>
                      {level}
                    </option>
                  ))}
                </Select>
              </div>
            )}
          </form.Field>
        </div>
        <form.Subscribe selector={(state) => state.isSubmitting}>
          {(isSubmitting) => (
            <Button type="submit" className="w-full" size="lg" loading={isSubmitting}>
              Create my plan
              <ArrowRight />
            </Button>
          )}
        </form.Subscribe>
      </form>
      <p className="text-center text-sm text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
