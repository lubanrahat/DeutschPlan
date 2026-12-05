import { z } from "zod";

export const cefrLevelSchema = z.enum(["A1", "A2", "B1", "B2", "C1"]);
export const learningCategorySchema = z.enum([
  "vocabulary",
  "grammar",
  "listening",
  "reading",
  "speaking",
  "writing",
  "revision",
  "assessment",
]);
export const taskStatusSchema = z.enum([
  "not_started",
  "in_progress",
  "completed",
  "skipped",
]);
export const taskPrioritySchema = z.enum(["low", "medium", "high", "urgent"]);
export const wordTypeSchema = z.enum([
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
export const vocabularyStatusSchema = z.enum([
  "new",
  "learning",
  "reviewing",
  "mastered",
]);
export const reviewGradeSchema = z.enum(["again", "hard", "good", "easy"]);
export const resourceTypeSchema = z.enum([
  "book",
  "course",
  "video",
  "podcast",
  "website",
  "pdf",
  "note",
]);

export const isoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use a YYYY-MM-DD date.")
  .refine((value) => {
    const date = new Date(`${value}T00:00:00Z`);
    return (
      !Number.isNaN(date.getTime()) &&
      date.toISOString().slice(0, 10) === value
    );
  }, "Use a real calendar date.");

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .nullable()
    .transform((value) => value || null);

const optionalUuid = z
  .string()
  .uuid()
  .optional()
  .nullable()
  .or(z.literal(""))
  .transform((value) => (value ? value : null));

export const taskInputSchema = z.object({
  title: z.string().trim().min(2, "Give the task a title.").max(200),
  description: optionalText(2000),
  category: z.string().trim().min(1).default("vocabulary"),
  level: cefrLevelSchema.default("A1"),
  priority: taskPrioritySchema.default("medium"),
  status: taskStatusSchema.default("not_started"),
  estimatedMinutes: z.coerce.number().int().min(5).max(480).default(20),
  scheduledDate: isoDateSchema.optional().nullable(),
  deadline: z.string().datetime({ offset: true }).optional().nullable(),
  notes: optionalText(3000),
  lessonId: optionalUuid,
  grammarTopicId: optionalUuid,
  vocabularyId: optionalUuid,
  recurrence: z
    .object({
      frequency: z.enum(["daily", "weekly", "monthly"]).default("daily"),
      daysOfWeek: z.array(z.number().int().min(0).max(6)).optional(),
      intervalCount: z.number().int().min(1).max(12).default(1),
    })
    .optional()
    .nullable(),
});

export const taskUpdateSchema = taskInputSchema.partial().extend({
  actualMinutes: z.coerce.number().int().min(0).max(10_000).optional(),
  completedAt: z.string().datetime({ offset: true }).optional().nullable(),
});

export const taskQuerySchema = z.object({
  status: taskStatusSchema.optional(),
  priority: taskPrioritySchema.optional(),
  level: cefrLevelSchema.optional(),
  category: z.string().optional(),
  search: z.string().trim().max(120).optional(),
  from: isoDateSchema.optional(),
  to: isoDateSchema.optional(),
  overdue: z.enum(["true", "false"]).optional(),
  sort: z
    .enum(["createdAt", "scheduledDate", "deadline", "priority", "title"])
    .default("scheduledDate"),
  order: z.enum(["asc", "desc"]).default("asc"),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(50),
});

export const vocabularyInputSchema = z.object({
  german: z.string().trim().min(1, "Enter a German word.").max(200),
  english: z.string().trim().min(1, "Enter an English translation.").max(300),
  bengali: optionalText(300),
  article: z.enum(["der", "die", "das"]).optional().nullable(),
  plural: optionalText(200),
  wordType: wordTypeSchema.default("other"),
  exampleDe: optionalText(500),
  exampleEn: optionalText(500),
  pronunciation: optionalText(200),
  audioUrl: z.string().url().optional().nullable().or(z.literal("")),
  level: cefrLevelSchema.default("A1"),
  topic: z.string().trim().min(1).max(100).default("Everyday life"),
  difficulty: z.coerce.number().int().min(1).max(5).default(2),
  status: vocabularyStatusSchema.default("new"),
  deckId: optionalUuid,
});

export const vocabularyUpdateSchema = vocabularyInputSchema.partial();

export const vocabularyQuerySchema = z.object({
  search: z.string().trim().max(120).optional(),
  level: cefrLevelSchema.optional(),
  topic: z.string().optional(),
  wordType: wordTypeSchema.optional(),
  status: vocabularyStatusSchema.optional(),
  due: z.enum(["true", "false"]).optional(),
  sort: z.enum(["createdAt", "german", "nextReviewAt"]).default("createdAt"),
  order: z.enum(["asc", "desc"]).default("desc"),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(50),
});

export const reviewInputSchema = z.object({
  rating: reviewGradeSchema,
  durationMs: z.coerce.number().int().min(0).max(600_000).default(0),
  reviewedAt: z.string().datetime({ offset: true }).optional(),
});

export const grammarProgressInputSchema = z.object({
  status: z.enum(["not_started", "learning", "completed"]).optional(),
  mastery: z.coerce.number().int().min(0).max(100).optional(),
  exercisesCompleted: z.coerce.number().int().min(0).optional(),
  exercisesCorrect: z.coerce.number().int().min(0).optional(),
  markCompleted: z.boolean().optional(),
});

export const studySessionInputSchema = z.object({
  category: learningCategorySchema.default("vocabulary"),
  taskId: optionalUuid,
  notes: optionalText(2000),
});

export const studySessionActionSchema = z.object({
  action: z.enum(["pause", "resume", "complete", "cancel", "update"]),
  notes: optionalText(2000),
  category: learningCategorySchema.optional(),
  taskId: optionalUuid,
});

export const resourceInputSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: optionalText(2000),
  type: resourceTypeSchema.default("website"),
  url: z.string().url().optional().nullable().or(z.literal("")),
  level: cefrLevelSchema.default("A1"),
  category: z.string().trim().max(100).default("General"),
  bookmarked: z.boolean().default(false),
  completed: z.boolean().default(false),
});

export const resourceUpdateSchema = resourceInputSchema.partial();

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  image: z.string().url().optional().nullable().or(z.literal("")),
  level: cefrLevelSchema.optional(),
  dailyGoalMinutes: z.coerce.number().int().min(5).max(300).optional(),
  timezone: z.string().trim().min(1).max(80).optional(),
  preferredLanguage: z.enum(["en", "bn", "de"]).optional(),
  onboardingCompleted: z.boolean().optional(),
});

export const settingsUpdateSchema = z.object({
  theme: z.enum(["light", "dark", "system"]).optional(),
  weekStartsOn: z.coerce.number().int().min(0).max(6).optional(),
  focusDurationMinutes: z.coerce.number().int().min(5).max(90).optional(),
  breakDurationMinutes: z.coerce.number().int().min(1).max(30).optional(),
  dailyReminderTime: z
    .string()
    .regex(/^\d{2}:\d{2}$/)
    .optional(),
  emailReminders: z.boolean().optional(),
  pushReminders: z.boolean().optional(),
  soundEffects: z.boolean().optional(),
  reduceMotion: z.boolean().optional(),
  showTranslations: z.boolean().optional(),
  targetLevel: cefrLevelSchema.optional(),
  weeklyGoalMinutes: z.coerce.number().int().min(30).max(2000).optional(),
});

export const csvVocabularyRowSchema = z.object({
  german: z.string().trim().min(1),
  english: z.string().trim().min(1),
  bengali: z.string().trim().optional(),
  article: z.enum(["der", "die", "das"]).optional(),
  plural: z.string().trim().optional(),
  wordType: wordTypeSchema.optional(),
  exampleDe: z.string().trim().optional(),
  exampleEn: z.string().trim().optional(),
  pronunciation: z.string().trim().optional(),
  level: cefrLevelSchema.optional(),
  topic: z.string().trim().optional(),
  difficulty: z.coerce.number().int().min(1).max(5).optional(),
});

export const csvImportSchema = z.object({
  rows: z.array(csvVocabularyRowSchema).min(1).max(2000),
});

export const plannerGoalSchema = z.object({
  date: isoDateSchema,
  targetMinutes: z.coerce.number().int().min(5).max(600),
});

export type TaskInput = z.infer<typeof taskInputSchema>;
export type VocabularyInput = z.infer<typeof vocabularyInputSchema>;
export type ReviewInput = z.infer<typeof reviewInputSchema>;
