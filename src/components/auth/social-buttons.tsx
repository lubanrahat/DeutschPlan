"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/primitives";
import { authClient } from "@/lib/auth-client";

const providers = [
  {
    id: "google" as const,
    label: "Google",
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
        <path
          fill="#EA4335"
          d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.2.8 3.9 1.5l2.7-2.6C16.9 3.3 14.7 2.3 12 2.3 6.6 2.3 2.3 6.6 2.3 12S6.6 21.7 12 21.7c5.7 0 9.5-4 9.5-9.7 0-.6-.1-1.1-.2-1.6H12Z"
        />
      </svg>
    ),
  },
  {
    id: "github" as const,
    label: "GitHub",
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
        <path d="M12 2.2a9.8 9.8 0 0 0-3.1 19.1c.5.1.7-.2.7-.5v-1.9c-2.8.6-3.4-1.2-3.4-1.2-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.6.3-1.1.6-1.4-2.2-.2-4.6-1.1-4.6-4.9 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.6 0 0 .8-.3 2.7 1a9.4 9.4 0 0 1 5 0c1.9-1.3 2.7-1 2.7-1 .5 1.3.2 2.3.1 2.6.6.7 1 1.6 1 2.7 0 3.8-2.4 4.7-4.6 4.9.4.3.7 1 .7 2v3c0 .3.2.6.7.5A9.8 9.8 0 0 0 12 2.2Z" />
      </svg>
    ),
  },
];

export function SocialButtons({
  googleEnabled,
  githubEnabled,
  callbackURL = "/dashboard",
}: {
  googleEnabled: boolean;
  githubEnabled: boolean;
  callbackURL?: string;
}) {
  const router = useRouter();
  const [pending, setPending] = useState<string | null>(null);
  const enabled = providers.filter((provider) =>
    provider.id === "google" ? googleEnabled : githubEnabled,
  );

  if (enabled.length === 0) return null;

  async function signIn(provider: "google" | "github") {
    setPending(provider);
    const { error } = await authClient.signIn.social({
      provider,
      callbackURL,
    });
    setPending(null);
    if (error) {
      toast.error(error.message ?? `Could not sign in with ${provider}.`);
      return;
    }
    router.refresh();
  }

  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {enabled.map((provider) => (
        <Button
          key={provider.id}
          type="button"
          variant="secondary"
          onClick={() => signIn(provider.id)}
          loading={pending === provider.id}
        >
          {provider.icon}
          Continue with {provider.label}
        </Button>
      ))}
    </div>
  );
}
