import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";

import { db } from "@/db";
import * as schema from "@/db/schema";
import { sendEmail } from "@/lib/email";

const googleConfigured =
  Boolean(process.env.GOOGLE_CLIENT_ID) &&
  Boolean(process.env.GOOGLE_CLIENT_SECRET);

const githubConfigured =
  Boolean(process.env.GITHUB_CLIENT_ID) &&
  Boolean(process.env.GITHUB_CLIENT_SECRET);

const trustedSocialProviders = [
  ...(googleConfigured ? ["google"] : []),
  ...(githubConfigured ? ["github"] : []),
];

export const auth = betterAuth({
  appName: "DeutschPlan",
  baseURL:
    process.env.BETTER_AUTH_URL ??
    process.env.NEXT_PUBLIC_APP_URL ??
    "http://localhost:3000",
  secret:
    process.env.BETTER_AUTH_SECRET ??
    "deutschplan-development-secret-change-me-before-production",
  trustedOrigins: [
    process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
    process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  ],
  database: drizzleAdapter(db, {
    provider: "pg",
    schema,
    usePlural: false,
  }),
  account: {
    accountLinking: {
      enabled: true,
      // Linking still requires the local account's email to be verified, so a
      // pre-registered unverified account can't be taken over by an OAuth login.
      trustedProviders: trustedSocialProviders,
    },
  },
  onAPIError: {
    // Send OAuth failures to our own sign-in page instead of Better Auth's
    // default error screen, where we can explain what went wrong.
    errorURL: "/login",
  },
  user: {
    additionalFields: {
      level: {
        type: "string",
        required: false,
        defaultValue: "A1",
        input: true,
      },
      dailyGoalMinutes: {
        type: "number",
        required: false,
        defaultValue: 30,
        input: true,
      },
      timezone: {
        type: "string",
        required: false,
        defaultValue: "UTC",
        input: true,
      },
      preferredLanguage: {
        type: "string",
        required: false,
        defaultValue: "en",
        input: true,
      },
      onboardingCompleted: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
    },
  },
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    requireEmailVerification: false,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => {
      void sendEmail({
        to: user.email,
        subject: "Reset your DeutschPlan password",
        text: `Hallo ${user.name}, use this secure link to reset your password: ${url}\n\nIf you did not request this, you can ignore this email.`,
      });
    },
    onPasswordReset: async ({ user }) => {
      console.info(`[deutschplan:auth] password reset for ${user.email}`);
    },
  },
  emailVerification: {
    sendOnSignUp: true,
    // Without this, an account that never clicked its signup link would have
    // no way to get a fresh link after the first one expires.
    sendOnSignIn: true,
    autoSignInAfterVerification: true,
    sendVerificationEmail: async ({ user, url }) => {
      void sendEmail({
        to: user.email,
        subject: "Willkommen bei DeutschPlan — verify your email",
        text: `Hallo ${user.name}, welcome to DeutschPlan. Verify your email: ${url}`,
      });
    },
  },
  socialProviders: {
    ...(googleConfigured
      ? {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
          },
        }
      : {}),
    ...(githubConfigured
      ? {
          github: {
            clientId: process.env.GITHUB_CLIENT_ID!,
            clientSecret: process.env.GITHUB_CLIENT_SECRET!,
          },
        }
      : {}),
  },
  session: {
    expiresIn: 60 * 60 * 24 * 30,
    updateAge: 60 * 60 * 24,
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60,
    },
  },
  rateLimit: {
    enabled: true,
    window: 60,
    max: 60,
    customRules: {
      "/sign-in/email": { window: 60, max: 8 },
      "/sign-up/email": { window: 60, max: 5 },
      "/request-password-reset": { window: 60, max: 3 },
    },
  },
  databaseHooks: {
    user: {
      create: {
        after: async (newUser) => {
          try {
            await Promise.all([
              db
                .insert(schema.userSettings)
                .values({
                  userId: newUser.id,
                  targetLevel: (newUser.level as "A1") ?? "A1",
                })
                .onConflictDoNothing(),
              db
                .insert(schema.userStreaks)
                .values({ userId: newUser.id })
                .onConflictDoNothing(),
              db
                .insert(schema.flashcardDecks)
                .values({
                  userId: newUser.id,
                  name: "My vocabulary",
                  description: "Cards added to your personal collection",
                  isDefault: true,
                })
                .onConflictDoNothing(),
            ]);
          } catch (error) {
            console.error("[deutschplan:auth] failed to provision user", error);
          }
        },
      },
    },
  },
  plugins: [nextCookies()],
});

export type Session = typeof auth.$Infer.Session;
