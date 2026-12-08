"use client";

import { useForm } from "@tanstack/react-form";
import {
  BadgeCheck,
  Bell,
  Check,
  KeyRound,
  MonitorCog,
  Palette,
  Save,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { useMotionPreference } from "@/components/motion-preference";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Select,
} from "@/components/ui/primitives";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { authClient } from "@/lib/auth-client";
import { apiFetch, jsonBody } from "@/lib/fetcher";
import { cn } from "@/lib/utils";

type Profile = {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  level: string;
  dailyGoalMinutes: number;
  timezone: string;
  preferredLanguage: string;
  createdAt: string | Date;
};

type Settings = {
  theme: string;
  weekStartsOn: number;
  focusDurationMinutes: number;
  breakDurationMinutes: number;
  dailyReminderTime: string;
  emailReminders: boolean;
  pushReminders: boolean;
  soundEffects: boolean;
  reduceMotion: boolean;
  showTranslations: boolean;
  targetLevel: string;
  weeklyGoalMinutes: number;
};

const timezones =
  typeof Intl !== "undefined"
    ? Intl.supportedValuesOf("timeZone")
    : ["UTC", "Europe/Berlin", "Asia/Dhaka", "America/New_York"];

export function SettingsPanel({
  profile,
  settings,
  streak,
}: {
  profile: Profile;
  settings: Settings;
  streak: { currentStreak: number; longestStreak: number } | null;
}) {
  return (
    <Tabs defaultValue="profile" className="space-y-4">
      <TabsList>
        <TabsTrigger value="profile">
          <UserRound className="mr-1.5 inline h-3.5 w-3.5" /> Profile
        </TabsTrigger>
        <TabsTrigger value="preferences">
          <Palette className="mr-1.5 inline h-3.5 w-3.5" /> Preferences
        </TabsTrigger>
        <TabsTrigger value="account">
          <ShieldCheck className="mr-1.5 inline h-3.5 w-3.5" /> Account
        </TabsTrigger>
      </TabsList>

      <TabsContent value="profile">
        <ProfileForm profile={profile} streak={streak} />
      </TabsContent>
      <TabsContent value="preferences">
        <PreferencesForm settings={settings} />
      </TabsContent>
      <TabsContent value="account">
        <AccountPanel profile={profile} />
      </TabsContent>
    </Tabs>
  );
}

function ProfileForm({
  profile,
  streak,
}: {
  profile: Profile;
  streak: { currentStreak: number; longestStreak: number } | null;
}) {
  const router = useRouter();
  const form = useForm({
    defaultValues: {
      name: profile.name,
      level: profile.level as "A1" | "A2" | "B1" | "B2" | "C1",
      dailyGoalMinutes: profile.dailyGoalMinutes,
      timezone: profile.timezone,
      preferredLanguage: profile.preferredLanguage as "en" | "bn" | "de",
    },
    onSubmit: async ({ value }) => {
      await apiFetch("/api/v1/profile", {
        method: "PATCH",
        ...jsonBody(value),
      });
      toast.success("Profile saved");
      router.refresh();
    },
  });

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Your profile</CardTitle>
          <CardDescription>
            This shapes your roadmap position, default study goal and interface
            language.
          </CardDescription>
        </div>
        <Badge tone="neutral">
          {streak?.currentStreak ?? 0}-day streak
        </Badge>
      </CardHeader>
      <CardContent>
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            event.stopPropagation();
            form.handleSubmit().catch((error) => {
              toast.error(error instanceof Error ? error.message : "Check the form.");
            });
          }}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <form.Field
              name="name"
              validators={{ onChange: z.string().min(2, "Enter your name.") }}
            >
              {(field) => (
                <div>
                  <Label htmlFor="profile-name">Name</Label>
                  <Input
                    id="profile-name"
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                  />
                  {field.state.meta.errors.length ? (
                    <p className="mt-1 text-xs text-[var(--danger)]">
                      {String(
                        field.state.meta.errors[0]?.message ??
                          field.state.meta.errors[0],
                      )}
                    </p>
                  ) : null}
                </div>
              )}
            </form.Field>
            <div>
              <Label htmlFor="profile-email">Email</Label>
              <Input id="profile-email" value={profile.email} disabled />
              <p className="mt-1 flex items-center gap-1 text-[10px] text-muted">
                {profile.emailVerified ? (
                  <>
                    <BadgeCheck className="h-3 w-3 text-[var(--success)]" /> Verified
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-3 w-3" /> Not verified — check your inbox
                  </>
                )}
              </p>
            </div>
            <form.Field name="level">
              {(field) => (
                <div>
                  <Label htmlFor="profile-level">Current level</Label>
                  <Select
                    id="profile-level"
                    value={field.state.value}
                    onChange={(event) =>
                      field.handleChange(
                        event.target.value as "A1" | "A2" | "B1" | "B2" | "C1",
                      )
                    }
                  >
                    {["A1", "A2", "B1", "B2", "C1"].map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </Select>
                </div>
              )}
            </form.Field>
            <form.Field name="dailyGoalMinutes">
              {(field) => (
                <div>
                  <Label htmlFor="profile-goal">Daily goal (minutes)</Label>
                  <Input
                    id="profile-goal"
                    type="number"
                    min={5}
                    max={300}
                    value={field.state.value}
                    onChange={(event) =>
                      field.handleChange(Number(event.target.value))
                    }
                  />
                </div>
              )}
            </form.Field>
            <form.Field name="timezone">
              {(field) => (
                <div>
                  <Label htmlFor="profile-timezone">Timezone</Label>
                  <Select
                    id="profile-timezone"
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                  >
                    {Array.from(new Set([profile.timezone, ...timezones])).map(
                      (zone) => (
                        <option key={zone} value={zone}>
                          {zone}
                        </option>
                      ),
                    )}
                  </Select>
                </div>
              )}
            </form.Field>
            <form.Field name="preferredLanguage">
              {(field) => (
                <div>
                  <Label htmlFor="profile-language">Explanation language</Label>
                  <Select
                    id="profile-language"
                    value={field.state.value}
                    onChange={(event) =>
                      field.handleChange(event.target.value as "en" | "bn" | "de")
                    }
                  >
                    <option value="en">English</option>
                    <option value="bn">বাংলা</option>
                    <option value="de">Deutsch</option>
                  </Select>
                </div>
              )}
            </form.Field>
          </div>
          <div className="flex justify-end border-t border-[var(--card-border)] pt-4">
            <form.Subscribe
              selector={(state) => [state.isSubmitting, state.isDirty]}
            >
              {([isSubmitting, isDirty]) => (
                <Button type="submit" loading={isSubmitting} disabled={!isDirty}>
                  <Save /> Save profile
                </Button>
              )}
            </form.Subscribe>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

function PreferencesForm({ settings }: { settings: Settings }) {
  const router = useRouter();
  const { setTheme } = useTheme();
  const { setReduceMotion } = useMotionPreference();

  // The database stays the source of truth; sync the client mirror whenever
  // the settings page loads so the preference survives new devices.
  useEffect(() => {
    setReduceMotion(settings.reduceMotion);
  }, [settings.reduceMotion, setReduceMotion]);

  const form = useForm({
    defaultValues: {
      theme: settings.theme as "light" | "dark" | "system",
      weekStartsOn: settings.weekStartsOn,
      focusDurationMinutes: settings.focusDurationMinutes,
      breakDurationMinutes: settings.breakDurationMinutes,
      dailyReminderTime: settings.dailyReminderTime,
      emailReminders: settings.emailReminders,
      pushReminders: settings.pushReminders,
      soundEffects: settings.soundEffects,
      reduceMotion: settings.reduceMotion,
      showTranslations: settings.showTranslations,
      targetLevel: settings.targetLevel as "A1" | "A2" | "B1" | "B2" | "C1",
      weeklyGoalMinutes: settings.weeklyGoalMinutes,
    },
    onSubmit: async ({ value }) => {
      await apiFetch("/api/v1/settings", {
        method: "PATCH",
        ...jsonBody(value),
      });
      setTheme(value.theme);
      setReduceMotion(value.reduceMotion);
      toast.success("Preferences saved");
      router.refresh();
    },
  });

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Study preferences</CardTitle>
          <CardDescription>
            Defaults for your planner, timer and reminders. Saved to{" "}
            <span className="font-mono text-[11px]">user_settings</span>.
          </CardDescription>
        </div>
        <Badge tone="primary">
          <MonitorCog className="h-3 w-3" /> Behaviour
        </Badge>
      </CardHeader>
      <CardContent>
        <form
          className="space-y-5"
          onSubmit={(event) => {
            event.preventDefault();
            event.stopPropagation();
            form.handleSubmit().catch((error) => {
              toast.error(error instanceof Error ? error.message : "Check the form.");
            });
          }}
        >
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <form.Field name="theme">
              {(field) => (
                <div>
                  <Label htmlFor="settings-theme">Appearance</Label>
                  <Select
                    id="settings-theme"
                    value={field.state.value}
                    onChange={(event) =>
                      field.handleChange(
                        event.target.value as "light" | "dark" | "system",
                      )
                    }
                  >
                    <option value="system">System</option>
                    <option value="light">Light</option>
                    <option value="dark">Dark</option>
                  </Select>
                </div>
              )}
            </form.Field>
            <form.Field name="targetLevel">
              {(field) => (
                <div>
                  <Label htmlFor="settings-target">Target level</Label>
                  <Select
                    id="settings-target"
                    value={field.state.value}
                    onChange={(event) =>
                      field.handleChange(
                        event.target.value as "A1" | "A2" | "B1" | "B2" | "C1",
                      )
                    }
                  >
                    {["A1", "A2", "B1", "B2", "C1"].map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </Select>
                </div>
              )}
            </form.Field>
            <form.Field name="focusDurationMinutes">
              {(field) => (
                <div>
                  <Label htmlFor="settings-focus">Focus length</Label>
                  <Input
                    id="settings-focus"
                    type="number"
                    min={5}
                    max={90}
                    value={field.state.value}
                    onChange={(event) =>
                      field.handleChange(Number(event.target.value))
                    }
                  />
                </div>
              )}
            </form.Field>
            <form.Field name="breakDurationMinutes">
              {(field) => (
                <div>
                  <Label htmlFor="settings-break">Break length</Label>
                  <Input
                    id="settings-break"
                    type="number"
                    min={1}
                    max={30}
                    value={field.state.value}
                    onChange={(event) =>
                      field.handleChange(Number(event.target.value))
                    }
                  />
                </div>
              )}
            </form.Field>
            <form.Field name="weeklyGoalMinutes">
              {(field) => (
                <div>
                  <Label htmlFor="settings-weekly">Weekly goal (minutes)</Label>
                  <Input
                    id="settings-weekly"
                    type="number"
                    min={30}
                    max={2000}
                    value={field.state.value}
                    onChange={(event) =>
                      field.handleChange(Number(event.target.value))
                    }
                  />
                </div>
              )}
            </form.Field>
            <form.Field name="dailyReminderTime">
              {(field) => (
                <div>
                  <Label htmlFor="settings-reminder">Daily reminder</Label>
                  <Input
                    id="settings-reminder"
                    type="time"
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                  />
                </div>
              )}
            </form.Field>
            <form.Field name="weekStartsOn">
              {(field) => (
                <div>
                  <Label htmlFor="settings-week-start">Week starts on</Label>
                  <Select
                    id="settings-week-start"
                    value={String(field.state.value)}
                    onChange={(event) =>
                      field.handleChange(Number(event.target.value))
                    }
                  >
                    {[
                      "Sunday",
                      "Monday",
                      "Tuesday",
                      "Wednesday",
                      "Thursday",
                      "Friday",
                      "Saturday",
                    ].map((day, index) => (
                      <option key={day} value={index}>
                        {day}
                      </option>
                    ))}
                  </Select>
                </div>
              )}
            </form.Field>
          </div>

          <div className="rounded-2xl border border-[var(--card-border)] p-4">
            <p className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-muted">
              <Bell className="h-3.5 w-3.5" /> Notifications & comfort
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {(
                [
                  ["emailReminders", "Email reminders", "A calm nudge, not spam."],
                  ["pushReminders", "Browser reminders", "Only if your browser allows it."],
                  ["soundEffects", "Sound effects", "Soft timer and review cues."],
                  ["reduceMotion", "Reduce motion", "Fewer animations and transitions."],
                  ["showTranslations", "Show translations", "Bengali and English hints on cards."],
                ] as const
              ).map(([name, label, hint]) => (
                <form.Field key={name} name={name}>
                  {(field) => (
                    <button
                      type="button"
                      onClick={() => field.handleChange(!field.state.value)}
                      className={cn(
                        "flex items-start gap-3 rounded-xl border p-3 text-left transition-colors",
                        field.state.value
                          ? "border-[var(--primary)] bg-[var(--primary-soft)]"
                          : "border-[var(--card-border)] hover:border-[var(--card-border-strong)]",
                      )}
                      aria-pressed={field.state.value}
                    >
                      <span
                        className={cn(
                          "mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-[5px] border",
                          field.state.value
                            ? "border-transparent bg-[var(--primary)] text-[var(--primary-foreground)]"
                            : "border-[var(--card-border-strong)]",
                        )}
                      >
                        {field.state.value ? <Check className="h-3 w-3" /> : null}
                      </span>
                      <span>
                        <span className="block text-[13px] font-medium">{label}</span>
                        <span className="block text-[11px] text-muted">{hint}</span>
                      </span>
                    </button>
                  )}
                </form.Field>
              ))}
            </div>
          </div>

          <div className="flex justify-end border-t border-[var(--card-border)] pt-4">
            <form.Subscribe selector={(state) => state.isSubmitting}>
              {(isSubmitting) => (
                <Button type="submit" loading={isSubmitting}>
                  <Save /> Save preferences
                </Button>
              )}
            </form.Subscribe>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

function AccountPanel({ profile }: { profile: Profile }) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Account details</CardTitle>
            <CardDescription>Your identity and security status.</CardDescription>
          </div>
          <Badge tone={profile.emailVerified ? "success" : "accent"}>
            {profile.emailVerified ? "Verified" : "Unverified"}
          </Badge>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex items-center justify-between rounded-xl border border-[var(--card-border)] px-3 py-2.5">
            <span className="text-muted">Name</span>
            <span className="font-medium">{profile.name}</span>
          </div>
          <div className="flex items-center justify-between rounded-xl border border-[var(--card-border)] px-3 py-2.5">
            <span className="text-muted">Email</span>
            <span className="font-medium">{profile.email}</span>
          </div>
          <div className="flex items-center justify-between rounded-xl border border-[var(--card-border)] px-3 py-2.5">
            <span className="text-muted">Member since</span>
            <span className="font-medium">
              {new Date(profile.createdAt).toLocaleDateString("en", {
                month: "long",
                year: "numeric",
              })}
            </span>
          </div>
          <div className="flex items-center justify-between rounded-xl border border-[var(--card-border)] px-3 py-2.5">
            <span className="text-muted">Sign-in method</span>
            <span className="font-medium">Email & password</span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Change password</CardTitle>
            <CardDescription>
              Use a strong password you do not reuse elsewhere.
            </CardDescription>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setShowPassword((value) => !value)}
          >
            <KeyRound /> {showPassword ? "Hide" : "Change"}
          </Button>
        </CardHeader>
        <CardContent>
          {showPassword ? (
            <PasswordForm onDone={() => setShowPassword(false)} />
          ) : (
            <p className="text-sm leading-relaxed text-muted">
              Your password is hashed by Better Auth. Changing it will keep your
              current session unless you choose to revoke other sessions.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function PasswordForm({ onDone }: { onDone: () => void }) {
  const form = useForm({
    defaultValues: { currentPassword: "", newPassword: "", confirm: "" },
    onSubmit: async ({ value }) => {
      const { error } = await authClient.changePassword({
        currentPassword: value.currentPassword,
        newPassword: value.newPassword,
        revokeOtherSessions: true,
      });
      if (error) {
        toast.error(error.message ?? "Could not change your password.");
        return;
      }
      toast.success("Password updated");
      form.reset();
      onDone();
    },
  });

  return (
    <form
      className="space-y-3"
      onSubmit={(event) => {
        event.preventDefault();
        event.stopPropagation();
        form.handleSubmit().catch((error) => {
          toast.error(error instanceof Error ? error.message : "Check the form.");
        });
      }}
    >
      <form.Field
        name="currentPassword"
        validators={{ onChange: z.string().min(1, "Enter your current password.") }}
      >
        {(field) => (
          <div>
            <Label htmlFor="current-password">Current password</Label>
            <Input
              id="current-password"
              type="password"
              autoComplete="current-password"
              value={field.state.value}
              onChange={(event) => field.handleChange(event.target.value)}
            />
          </div>
        )}
      </form.Field>
      <form.Field
        name="newPassword"
        validators={{ onChange: z.string().min(8, "Use at least 8 characters.") }}
      >
        {(field) => (
          <div>
            <Label htmlFor="new-password">New password</Label>
            <Input
              id="new-password"
              type="password"
              autoComplete="new-password"
              value={field.state.value}
              onChange={(event) => field.handleChange(event.target.value)}
            />
            {field.state.meta.errors.length ? (
              <p className="mt-1 text-xs text-[var(--danger)]">
                {String(
                  field.state.meta.errors[0]?.message ??
                    field.state.meta.errors[0],
                )}
              </p>
            ) : null}
          </div>
        )}
      </form.Field>
      <form.Field
        name="confirm"
        validators={{
          onChangeListenTo: ["newPassword"],
          onChange: ({ value, fieldApi }) =>
            value !== fieldApi.form.getFieldValue("newPassword")
              ? "Passwords do not match."
              : undefined,
        }}
      >
        {(field) => (
          <div>
            <Label htmlFor="confirm-password">Confirm new password</Label>
            <Input
              id="confirm-password"
              type="password"
              autoComplete="new-password"
              value={field.state.value}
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
          <Button type="submit" loading={isSubmitting} className="w-full">
            Update password
          </Button>
        )}
      </form.Subscribe>
    </form>
  );
}
