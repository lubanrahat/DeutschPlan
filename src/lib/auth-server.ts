import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

import { auth } from "@/lib/auth";

export const getSession = cache(async () => {
  return auth.api.getSession({ headers: await headers() });
});

export async function requireSession() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }
  return session;
}

export async function requireApiSession() {
  const session = await auth.api.getSession({ headers: await headers() });
  return session;
}

export type AuthenticatedSession = NonNullable<
  Awaited<ReturnType<typeof getSession>>
>;
