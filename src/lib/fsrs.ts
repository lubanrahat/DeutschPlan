import { DefaultScheduler, Rating } from "ts-fsrs";

export type ReviewGrade = "again" | "hard" | "good" | "easy";

export const reviewGradeToRating: Record<ReviewGrade, Rating> = {
  again: Rating.Again,
  hard: Rating.Hard,
  good: Rating.Good,
  easy: Rating.Easy,
};

export type FsrsVocabularyState = {
  id: string;
  fsrsDue: Date | null;
  fsrsStability: number;
  fsrsStabilityFast: number;
  fsrsDifficulty: number;
  fsrsElapsedDays: number;
  fsrsScheduledDays: number;
  fsrsReps: number;
  fsrsLapses: number;
  fsrsState: number;
  fsrsLearningSteps: number;
  fsrsLastReview: Date | null;
  createdAt: Date;
};

export type FsrsResult = {
  dueAt: Date;
  stability: number;
  stabilityFast: number;
  difficulty: number;
  elapsedDays: number;
  scheduledDays: number;
  reps: number;
  lapses: number;
  state: number;
  learningStep: number;
  lastReviewAt: Date;
};

let schedulerPromise: ReturnType<typeof DefaultScheduler> | null = null;

function getScheduler() {
  schedulerPromise ??= DefaultScheduler({
    desiredRetention: 0.9,
    enableShortTerm: true,
    learningSteps: ["1m", "10m"],
    relearningSteps: ["10m"],
  });
  return schedulerPromise;
}

const stateToScheduleStatus: Record<number, string> = {
  0: "new",
  1: "learning",
  2: "review",
  3: "relearning",
};

type RuntimeCard = {
  dueAt: Date;
  stability: number;
  stabilityFast?: number;
  difficulty: number;
  state: 0 | 1 | 2 | 3;
  scheduleStatus: string;
  cardId: string | number;
  reps: number;
  lapses: number;
  scheduledDays: number;
  learningStep: number;
  lastReviewAt: Date | null;
};

export async function createNewFsrsState(now = new Date()) {
  const scheduler = await getScheduler();
  const card = scheduler.newCard({ now }) as unknown as RuntimeCard;
  return {
    fsrsDue: card.dueAt,
    fsrsStability: card.stability,
    fsrsStabilityFast: card.stabilityFast ?? 0,
    fsrsDifficulty: card.difficulty,
    fsrsElapsedDays: 0,
    fsrsScheduledDays: card.scheduledDays,
    fsrsReps: card.reps,
    fsrsLapses: card.lapses,
    fsrsState: card.state,
    fsrsLearningSteps: card.learningStep,
    fsrsLastReview: null,
  };
}

export async function scheduleVocabularyReview(
  vocabulary: FsrsVocabularyState,
  grade: ReviewGrade,
  now = new Date(),
): Promise<FsrsResult> {
  const scheduler = await getScheduler();

  const card = {
    cardId: vocabulary.id,
    dueAt: vocabulary.fsrsDue ?? vocabulary.createdAt,
    stability: vocabulary.fsrsStability,
    stabilityFast: vocabulary.fsrsStabilityFast,
    difficulty: vocabulary.fsrsDifficulty,
    state: vocabulary.fsrsState,
    scheduleStatus:
      stateToScheduleStatus[vocabulary.fsrsState] ??
      (vocabulary.fsrsReps > 0 ? "review" : "new"),
    reps: vocabulary.fsrsReps,
    lapses: vocabulary.fsrsLapses,
    scheduledDays: vocabulary.fsrsScheduledDays,
    learningStep: vocabulary.fsrsLearningSteps,
    lastReviewAt: vocabulary.fsrsLastReview,
  };

  const result = scheduler.review({
    card: card as never,
    now,
    grade: reviewGradeToRating[grade] as never,
  });
  const resultCard = result.card as unknown as RuntimeCard;

  const elapsedDays = Math.max(
    0,
    Math.round(
      (now.getTime() -
        (vocabulary.fsrsLastReview?.getTime() ??
          vocabulary.createdAt.getTime())) /
        86_400_000,
    ),
  );

  return {
    dueAt: resultCard.dueAt,
    stability: resultCard.stability,
    stabilityFast: resultCard.stabilityFast ?? 0,
    difficulty: resultCard.difficulty,
    elapsedDays,
    scheduledDays: Math.max(0, Math.round(resultCard.scheduledDays)),
    reps: resultCard.reps,
    lapses: resultCard.lapses,
    state: resultCard.state,
    learningStep: resultCard.learningStep,
    lastReviewAt: resultCard.lastReviewAt ?? now,
  };
}

export async function previewVocabularyReview(
  vocabulary: FsrsVocabularyState,
  now = new Date(),
) {
  const grades: ReviewGrade[] = ["again", "hard", "good", "easy"];
  const previews = await Promise.all(
    grades.map(async (grade) => {
      const result = await scheduleVocabularyReview(vocabulary, grade, now);
      return {
        grade,
        dueAt: result.dueAt.toISOString(),
        scheduledDays: result.scheduledDays,
      };
    }),
  );
  return Object.fromEntries(
    previews.map((item) => [item.grade, item]),
  ) as Record<ReviewGrade, { grade: ReviewGrade; dueAt: string; scheduledDays: number }>;
}

export function retentionRate(timesReviewed: number, timesCorrect: number) {
  if (timesReviewed === 0) return 0;
  return Math.round((timesCorrect / timesReviewed) * 100);
}
