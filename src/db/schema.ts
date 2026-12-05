import { relations, sql } from "drizzle-orm";
import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  real,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

/* -------------------------------------------------------------------------- */
/*                                  Enums                                     */
/* -------------------------------------------------------------------------- */

export const cefrLevelEnum = pgEnum("cefr_level", [
  "A1",
  "A2",
  "B1",
  "B2",
  "C1",
]);

export const learningCategoryEnum = pgEnum("learning_category", [
  "vocabulary",
  "grammar",
  "listening",
  "reading",
  "speaking",
  "writing",
  "revision",
  "assessment",
]);

export const lessonTypeEnum = pgEnum("lesson_type", [
  "lesson",
  "grammar",
  "vocabulary",
  "reading",
  "listening",
  "speaking",
  "writing",
  "revision",
  "assessment",
]);

export const taskStatusEnum = pgEnum("task_status", [
  "not_started",
  "in_progress",
  "completed",
  "skipped",
]);

export const taskPriorityEnum = pgEnum("task_priority", [
  "low",
  "medium",
  "high",
  "urgent",
]);

export const vocabularyArticleEnum = pgEnum("vocabulary_article", [
  "der",
  "die",
  "das",
]);

export const wordTypeEnum = pgEnum("word_type", [
  "noun",
  "verb",
  "adjective",
  "adverb",
  "preposition",
  "pronoun",
  "conjunction",
  "phrase",
  "other",
]);

export const vocabularyStatusEnum = pgEnum("vocabulary_status", [
  "new",
  "learning",
  "reviewing",
  "mastered",
]);

export const reviewRatingEnum = pgEnum("review_rating", [
  "again",
  "hard",
  "good",
  "easy",
]);

export const grammarStatusEnum = pgEnum("grammar_status", [
  "not_started",
  "learning",
  "completed",
]);

export const sessionStatusEnum = pgEnum("session_status", [
  "active",
  "paused",
  "completed",
  "cancelled",
]);

export const resourceTypeEnum = pgEnum("resource_type", [
  "book",
  "course",
  "video",
  "podcast",
  "website",
  "pdf",
  "note",
]);

/* -------------------------------------------------------------------------- */
/*                                Better Auth                                 */
/* -------------------------------------------------------------------------- */

export const user = pgTable(
  "user",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull().unique(),
    emailVerified: boolean("email_verified").default(false).notNull(),
    image: text("image"),
    level: cefrLevelEnum("level").default("A1").notNull(),
    dailyGoalMinutes: integer("daily_goal_minutes").default(30).notNull(),
    timezone: text("timezone").default("UTC").notNull(),
    preferredLanguage: text("preferred_language").default("en").notNull(),
    onboardingCompleted: boolean("onboarding_completed").default(false).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("user_email_idx").on(table.email)],
);

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [index("session_user_id_idx").on(table.userId)],
);

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at", {
      withTimezone: true,
    }),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at", {
      withTimezone: true,
    }),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("account_user_id_idx").on(table.userId)],
);

export const verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("verification_identifier_idx").on(table.identifier)],
);

/* -------------------------------------------------------------------------- */
/*                              User preferences                              */
/* -------------------------------------------------------------------------- */

export const userSettings = pgTable("user_settings", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  theme: text("theme").default("system").notNull(),
  weekStartsOn: integer("week_starts_on").default(1).notNull(),
  focusDurationMinutes: integer("focus_duration_minutes").default(25).notNull(),
  breakDurationMinutes: integer("break_duration_minutes").default(5).notNull(),
  dailyReminderTime: text("daily_reminder_time").default("19:00").notNull(),
  emailReminders: boolean("email_reminders").default(true).notNull(),
  pushReminders: boolean("push_reminders").default(false).notNull(),
  soundEffects: boolean("sound_effects").default(true).notNull(),
  reduceMotion: boolean("reduce_motion").default(false).notNull(),
  showTranslations: boolean("show_translations").default(true).notNull(),
  targetLevel: cefrLevelEnum("target_level").default("B1").notNull(),
  weeklyGoalMinutes: integer("weekly_goal_minutes").default(210).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

export const userStreaks = pgTable("user_streaks", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  currentStreak: integer("current_streak").default(0).notNull(),
  longestStreak: integer("longest_streak").default(0).notNull(),
  lastStudyDate: date("last_study_date"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

/* -------------------------------------------------------------------------- */
/*                               Learning plan                                */
/* -------------------------------------------------------------------------- */

export const learningLevels = pgTable("learning_levels", {
  id: uuid("id").defaultRandom().primaryKey(),
  code: cefrLevelEnum("code").notNull().unique(),
  name: text("name").notNull(),
  tagline: text("tagline").notNull(),
  description: text("description").notNull(),
  orderIndex: integer("order_index").notNull(),
  estimatedHours: integer("estimated_hours").default(80).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const learningModules = pgTable(
  "learning_modules",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    levelId: uuid("level_id")
      .notNull()
      .references(() => learningLevels.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    titleDe: text("title_de"),
    description: text("description").notNull(),
    orderIndex: integer("order_index").notNull(),
    estimatedMinutes: integer("estimated_minutes").default(180).notNull(),
    icon: text("icon").default("book-open").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("learning_modules_level_idx").on(table.levelId)],
);

export const learningLessons = pgTable(
  "learning_lessons",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    moduleId: uuid("module_id")
      .notNull()
      .references(() => learningModules.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    titleDe: text("title_de"),
    summary: text("summary").notNull(),
    type: lessonTypeEnum("type").default("lesson").notNull(),
    content: jsonb("content").$type<Record<string, unknown>>(),
    orderIndex: integer("order_index").notNull(),
    estimatedMinutes: integer("estimated_minutes").default(20).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("learning_lessons_module_idx").on(table.moduleId)],
);

export const userLessonProgress = pgTable(
  "user_lesson_progress",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    lessonId: uuid("lesson_id")
      .notNull()
      .references(() => learningLessons.id, { onDelete: "cascade" }),
    status: text("status").default("in_progress").notNull(),
    mastery: integer("mastery").default(0).notNull(),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    uniqueIndex("user_lesson_progress_unique").on(
      table.userId,
      table.lessonId,
    ),
    index("user_lesson_progress_user_idx").on(table.userId),
  ],
);

/* -------------------------------------------------------------------------- */
/*                                  Tasks                                     */
/* -------------------------------------------------------------------------- */

export const taskCategories = pgTable("task_categories", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: text("slug").notNull().unique(),
  label: text("label").notNull(),
  labelDe: text("label_de"),
  color: text("color").notNull(),
  icon: text("icon").notNull(),
  category: learningCategoryEnum("category").notNull(),
  orderIndex: integer("order_index").default(0).notNull(),
});

export const recurringTasks = pgTable("recurring_tasks", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  template: jsonb("template").$type<Record<string, unknown>>().notNull(),
  frequency: text("frequency").default("daily").notNull(),
  daysOfWeek: jsonb("days_of_week").$type<number[]>(),
  intervalCount: integer("interval_count").default(1).notNull(),
  nextRunAt: timestamp("next_run_at", { withTimezone: true }),
  active: boolean("active").default(true).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

export const tasks = pgTable(
  "tasks",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    description: text("description"),
    categoryId: uuid("category_id").references(() => taskCategories.id, {
      onDelete: "set null",
    }),
    level: cefrLevelEnum("level").default("A1").notNull(),
    priority: taskPriorityEnum("priority").default("medium").notNull(),
    status: taskStatusEnum("status").default("not_started").notNull(),
    estimatedMinutes: integer("estimated_minutes").default(20).notNull(),
    actualMinutes: integer("actual_minutes").default(0).notNull(),
    scheduledDate: date("scheduled_date"),
    deadline: timestamp("deadline", { withTimezone: true }),
    notes: text("notes"),
    lessonId: uuid("lesson_id").references(() => learningLessons.id, {
      onDelete: "set null",
    }),
    grammarTopicId: uuid("grammar_topic_id").references(
      () => grammarTopics.id,
      { onDelete: "set null" },
    ),
    vocabularyId: uuid("vocabulary_id").references(() => vocabulary.id, {
      onDelete: "set null",
    }),
    recurringTaskId: uuid("recurring_task_id").references(
      () => recurringTasks.id,
      { onDelete: "set null" },
    ),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (table) => [
    index("tasks_user_idx").on(table.userId),
    index("tasks_status_idx").on(table.userId, table.status),
    index("tasks_scheduled_idx").on(table.userId, table.scheduledDate),
    index("tasks_deadline_idx").on(table.userId, table.deadline),
  ],
);

export const taskCompletions = pgTable(
  "task_completions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    taskId: uuid("task_id")
      .notNull()
      .references(() => tasks.id, { onDelete: "cascade" }),
    completedAt: timestamp("completed_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    minutesSpent: integer("minutes_spent").default(0).notNull(),
  },
  (table) => [index("task_completions_user_idx").on(table.userId)],
);

/* -------------------------------------------------------------------------- */
/*                               Study sessions                               */
/* -------------------------------------------------------------------------- */

export const studySessions = pgTable(
  "study_sessions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    taskId: uuid("task_id").references(() => tasks.id, {
      onDelete: "set null",
    }),
    category: learningCategoryEnum("category").default("vocabulary").notNull(),
    status: sessionStatusEnum("status").default("active").notNull(),
    startedAt: timestamp("started_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    lastResumedAt: timestamp("last_resumed_at", { withTimezone: true }),
    endedAt: timestamp("ended_at", { withTimezone: true }),
    pausedAt: timestamp("paused_at", { withTimezone: true }),
    durationSeconds: integer("duration_seconds").default(0).notNull(),
    accumulatedSeconds: integer("accumulated_seconds").default(0).notNull(),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("study_sessions_user_idx").on(table.userId),
    index("study_sessions_started_idx").on(table.userId, table.startedAt),
    index("study_sessions_status_idx").on(table.userId, table.status),
  ],
);

/* -------------------------------------------------------------------------- */
/*                                Vocabulary                                  */
/* -------------------------------------------------------------------------- */

export const flashcardDecks = pgTable(
  "flashcard_decks",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    description: text("description"),
    level: cefrLevelEnum("level").default("A1").notNull(),
    color: text("color").default("#38bdf8").notNull(),
    isDefault: boolean("is_default").default(false).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("flashcard_decks_user_idx").on(table.userId)],
);

export const vocabulary = pgTable(
  "vocabulary",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    deckId: uuid("deck_id").references(() => flashcardDecks.id, {
      onDelete: "set null",
    }),
    german: text("german").notNull(),
    english: text("english").notNull(),
    bengali: text("bengali"),
    article: vocabularyArticleEnum("article"),
    plural: text("plural"),
    wordType: wordTypeEnum("word_type").default("other").notNull(),
    exampleDe: text("example_de"),
    exampleEn: text("example_en"),
    pronunciation: text("pronunciation"),
    audioUrl: text("audio_url"),
    level: cefrLevelEnum("level").default("A1").notNull(),
    topic: text("topic").default("Everyday life").notNull(),
    difficulty: integer("difficulty").default(2).notNull(),
    status: vocabularyStatusEnum("status").default("new").notNull(),
    timesReviewed: integer("times_reviewed").default(0).notNull(),
    timesCorrect: integer("times_correct").default(0).notNull(),
    lastReviewedAt: timestamp("last_reviewed_at", { withTimezone: true }),
    nextReviewAt: timestamp("next_review_at", { withTimezone: true }),
    fsrsDue: timestamp("fsrs_due", { withTimezone: true }),
    fsrsStability: real("fsrs_stability").default(0).notNull(),
    fsrsStabilityFast: real("fsrs_stability_fast").default(0).notNull(),
    fsrsDifficulty: real("fsrs_difficulty").default(0).notNull(),
    fsrsElapsedDays: integer("fsrs_elapsed_days").default(0).notNull(),
    fsrsScheduledDays: integer("fsrs_scheduled_days").default(0).notNull(),
    fsrsReps: integer("fsrs_reps").default(0).notNull(),
    fsrsLapses: integer("fsrs_lapses").default(0).notNull(),
    fsrsState: integer("fsrs_state").default(0).notNull(),
    fsrsLearningSteps: integer("fsrs_learning_steps").default(0).notNull(),
    fsrsLastReview: timestamp("fsrs_last_review", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (table) => [
    index("vocabulary_user_idx").on(table.userId),
    index("vocabulary_due_idx").on(table.userId, table.nextReviewAt),
    index("vocabulary_level_idx").on(table.userId, table.level),
    index("vocabulary_topic_idx").on(table.userId, table.topic),
  ],
);

export const vocabularyReviews = pgTable(
  "vocabulary_reviews",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    vocabularyId: uuid("vocabulary_id")
      .notNull()
      .references(() => vocabulary.id, { onDelete: "cascade" }),
    rating: reviewRatingEnum("rating").notNull(),
    reviewedAt: timestamp("reviewed_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    scheduledDays: integer("scheduled_days").notNull(),
    elapsedDays: integer("elapsed_days").default(0).notNull(),
    stability: real("stability").notNull(),
    difficulty: real("difficulty").notNull(),
    nextReviewAt: timestamp("next_review_at", { withTimezone: true }).notNull(),
    durationMs: integer("duration_ms").default(0).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("vocabulary_reviews_user_idx").on(table.userId),
    index("vocabulary_reviews_vocab_idx").on(table.vocabularyId),
  ],
);

/* -------------------------------------------------------------------------- */
/*                                  Grammar                                   */
/* -------------------------------------------------------------------------- */

export const grammarTopics = pgTable(
  "grammar_topics",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: text("slug").notNull().unique(),
    level: cefrLevelEnum("level").default("A1").notNull(),
    title: text("title").notNull(),
    titleDe: text("title_de").notNull(),
    summary: text("summary").notNull(),
    explanationDe: text("explanation_de").notNull(),
    explanationEn: text("explanation_en").notNull(),
    explanationBn: text("explanation_bn"),
    examples: jsonb("examples")
      .$type<{ de: string; en: string; note?: string }[]>()
      .default(sql`'[]'::jsonb`)
      .notNull(),
    commonMistakes: jsonb("common_mistakes")
      .$type<{ wrong: string; right: string; why: string }[]>()
      .default(sql`'[]'::jsonb`)
      .notNull(),
    exercises: jsonb("exercises")
      .$type<
        {
          question: string;
          options: string[];
          answer: number;
          explanation: string;
        }[]
      >()
      .default(sql`'[]'::jsonb`)
      .notNull(),
    orderIndex: integer("order_index").default(0).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("grammar_topics_level_idx").on(table.level),
    index("grammar_topics_order_idx").on(table.orderIndex),
  ],
);

export const grammarProgress = pgTable(
  "grammar_progress",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    topicId: uuid("topic_id")
      .notNull()
      .references(() => grammarTopics.id, { onDelete: "cascade" }),
    status: grammarStatusEnum("status").default("not_started").notNull(),
    mastery: integer("mastery").default(0).notNull(),
    exercisesCompleted: integer("exercises_completed").default(0).notNull(),
    exercisesCorrect: integer("exercises_correct").default(0).notNull(),
    lastStudiedAt: timestamp("last_studied_at", { withTimezone: true }),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    uniqueIndex("grammar_progress_unique").on(table.userId, table.topicId),
    index("grammar_progress_user_idx").on(table.userId),
  ],
);

/* -------------------------------------------------------------------------- */
/*                                 Resources                                  */
/* -------------------------------------------------------------------------- */

export const learningResources = pgTable(
  "learning_resources",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    description: text("description"),
    type: resourceTypeEnum("type").default("website").notNull(),
    url: text("url"),
    level: cefrLevelEnum("level").default("A1").notNull(),
    category: text("category").default("General").notNull(),
    bookmarked: boolean("bookmarked").default(false).notNull(),
    completed: boolean("completed").default(false).notNull(),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    fileName: text("file_name"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (table) => [
    index("learning_resources_user_idx").on(table.userId),
    index("learning_resources_type_idx").on(table.userId, table.type),
  ],
);

/* -------------------------------------------------------------------------- */
/*                                 Daily goals                                */
/* -------------------------------------------------------------------------- */

export const dailyGoals = pgTable(
  "daily_goals",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    date: date("date").notNull(),
    targetMinutes: integer("target_minutes").default(30).notNull(),
    completedMinutes: integer("completed_minutes").default(0).notNull(),
    tasksCompleted: integer("tasks_completed").default(0).notNull(),
    reviewsCompleted: integer("reviews_completed").default(0).notNull(),
    goalMet: boolean("goal_met").default(false).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    uniqueIndex("daily_goals_user_date_unique").on(table.userId, table.date),
    index("daily_goals_user_idx").on(table.userId),
  ],
);

/* -------------------------------------------------------------------------- */
/*                                 Relations                                  */
/* -------------------------------------------------------------------------- */

export const userRelations = relations(user, ({ many, one }) => ({
  sessions: many(session),
  accounts: many(account),
  settings: one(userSettings),
  streak: one(userStreaks),
  tasks: many(tasks),
  vocabulary: many(vocabulary),
  studySessions: many(studySessions),
  grammarProgress: many(grammarProgress),
  resources: many(learningResources),
  dailyGoals: many(dailyGoals),
}));

export const sessionRelations = relations(session, ({ one }) => ({
  user: one(user, { fields: [session.userId], references: [user.id] }),
}));

export const accountRelations = relations(account, ({ one }) => ({
  user: one(user, { fields: [account.userId], references: [user.id] }),
}));

export const userSettingsRelations = relations(userSettings, ({ one }) => ({
  user: one(user, { fields: [userSettings.userId], references: [user.id] }),
}));

export const userStreakRelations = relations(userStreaks, ({ one }) => ({
  user: one(user, { fields: [userStreaks.userId], references: [user.id] }),
}));

export const learningLevelRelations = relations(
  learningLevels,
  ({ many }) => ({ modules: many(learningModules) }),
);

export const learningModuleRelations = relations(
  learningModules,
  ({ one, many }) => ({
    level: one(learningLevels, {
      fields: [learningModules.levelId],
      references: [learningLevels.id],
    }),
    lessons: many(learningLessons),
  }),
);

export const learningLessonRelations = relations(
  learningLessons,
  ({ one, many }) => ({
    module: one(learningModules, {
      fields: [learningLessons.moduleId],
      references: [learningModules.id],
    }),
    progress: many(userLessonProgress),
  }),
);

export const userLessonProgressRelations = relations(
  userLessonProgress,
  ({ one }) => ({
    user: one(user, {
      fields: [userLessonProgress.userId],
      references: [user.id],
    }),
    lesson: one(learningLessons, {
      fields: [userLessonProgress.lessonId],
      references: [learningLessons.id],
    }),
  }),
);

export const taskCategoryRelations = relations(taskCategories, ({ many }) => ({
  tasks: many(tasks),
}));

export const taskRelations = relations(tasks, ({ one, many }) => ({
  user: one(user, { fields: [tasks.userId], references: [user.id] }),
  category: one(taskCategories, {
    fields: [tasks.categoryId],
    references: [taskCategories.id],
  }),
  lesson: one(learningLessons, {
    fields: [tasks.lessonId],
    references: [learningLessons.id],
  }),
  completions: many(taskCompletions),
  studySessions: many(studySessions),
}));

export const taskCompletionRelations = relations(
  taskCompletions,
  ({ one }) => ({
    task: one(tasks, {
      fields: [taskCompletions.taskId],
      references: [tasks.id],
    }),
  }),
);

export const studySessionRelations = relations(studySessions, ({ one }) => ({
  user: one(user, {
    fields: [studySessions.userId],
    references: [user.id],
  }),
  task: one(tasks, {
    fields: [studySessions.taskId],
    references: [tasks.id],
  }),
}));

export const vocabularyRelations = relations(
  vocabulary,
  ({ one, many }) => ({
    user: one(user, { fields: [vocabulary.userId], references: [user.id] }),
    deck: one(flashcardDecks, {
      fields: [vocabulary.deckId],
      references: [flashcardDecks.id],
    }),
    reviews: many(vocabularyReviews),
  }),
);

export const vocabularyReviewRelations = relations(
  vocabularyReviews,
  ({ one }) => ({
    vocabulary: one(vocabulary, {
      fields: [vocabularyReviews.vocabularyId],
      references: [vocabulary.id],
    }),
  }),
);

export const flashcardDeckRelations = relations(
  flashcardDecks,
  ({ many }) => ({ vocabulary: many(vocabulary) }),
);

export const grammarTopicRelations = relations(
  grammarTopics,
  ({ many }) => ({ progress: many(grammarProgress) }),
);

export const grammarProgressRelations = relations(
  grammarProgress,
  ({ one }) => ({
    user: one(user, {
      fields: [grammarProgress.userId],
      references: [user.id],
    }),
    topic: one(grammarTopics, {
      fields: [grammarProgress.topicId],
      references: [grammarTopics.id],
    }),
  }),
);

export const learningResourceRelations = relations(
  learningResources,
  ({ one }) => ({
    user: one(user, {
      fields: [learningResources.userId],
      references: [user.id],
    }),
  }),
);

export const dailyGoalRelations = relations(dailyGoals, ({ one }) => ({
  user: one(user, { fields: [dailyGoals.userId], references: [user.id] }),
}));

export const recurringTaskRelations = relations(
  recurringTasks,
  ({ one }) => ({
    user: one(user, {
      fields: [recurringTasks.userId],
      references: [user.id],
    }),
  }),
);

export type User = typeof user.$inferSelect;
export type Task = typeof tasks.$inferSelect;
export type NewTask = typeof tasks.$inferInsert;
export type Vocabulary = typeof vocabulary.$inferSelect;
export type NewVocabulary = typeof vocabulary.$inferInsert;
export type GrammarTopic = typeof grammarTopics.$inferSelect;
export type StudySession = typeof studySessions.$inferSelect;
export type LearningLevel = typeof learningLevels.$inferSelect;
export type LearningModule = typeof learningModules.$inferSelect;
export type LearningLesson = typeof learningLessons.$inferSelect;
export type LearningResource = typeof learningResources.$inferSelect;
