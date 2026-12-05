import type { Metadata } from "next";

import { SettingsPanel } from "@/components/settings/settings-panel";
import { PageHeader } from "@/components/ui/primitives";
import { requireSession } from "@/lib/auth-server";
import { getProfile } from "@/server/services/profile";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const session = await requireSession();
  const data = await getProfile(session.user.id);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Einstellungen"
        title="Settings"
        description="Profile, study defaults, reminders and security. Changes are written to PostgreSQL and reflected across the app."
      />
      <SettingsPanel
        profile={{
          id: data.profile.id,
          name: data.profile.name,
          email: data.profile.email,
          emailVerified: data.profile.emailVerified,
          level: data.profile.level,
          dailyGoalMinutes: data.profile.dailyGoalMinutes,
          timezone: data.profile.timezone,
          preferredLanguage: data.profile.preferredLanguage,
          createdAt: data.profile.createdAt,
        }}
        settings={{
          theme: data.settings?.theme ?? "system",
          weekStartsOn: data.settings?.weekStartsOn ?? 1,
          focusDurationMinutes: data.settings?.focusDurationMinutes ?? 25,
          breakDurationMinutes: data.settings?.breakDurationMinutes ?? 5,
          dailyReminderTime: data.settings?.dailyReminderTime ?? "19:00",
          emailReminders: data.settings?.emailReminders ?? true,
          pushReminders: data.settings?.pushReminders ?? false,
          soundEffects: data.settings?.soundEffects ?? true,
          reduceMotion: data.settings?.reduceMotion ?? false,
          showTranslations: data.settings?.showTranslations ?? true,
          targetLevel: data.settings?.targetLevel ?? "B1",
          weeklyGoalMinutes: data.settings?.weeklyGoalMinutes ?? 210,
        }}
        streak={
          data.streak
            ? {
                currentStreak: data.streak.currentStreak,
                longestStreak: data.streak.longestStreak,
              }
            : null
        }
      />
    </div>
  );
}
