export type DailyItem = {
  id: string;
  text: string;
  checked: boolean;
  section?: "BEFORE_DINNER" | "AFTER_DINNER";
};

export type DailyPlan = {
  date: string;           // YYYY-MM-DD
  items: DailyItem[];
  finalizedAt?: string;   // '하루 마무리하기' 클릭 시만 생성
  updatedAt: string;      // ISO
};

export type DailyPlansByDate = Record<string, DailyPlan>;

export type DailyMeta = {
  lastSeenSystemDate: string; // YYYY-MM-DD
};

// 기존 호환성을 위한 타입 (점진적 마이그레이션)
export interface DailyPlanItem {
  id: string;
  text: string;
  checked: boolean;
  section?: 'before' | 'after'; // 'before' = 저녁 전, 'after' = 저녁 후
}

export interface UiState {
  viewDate: string; // YYYY-MM-DD
  previewTomorrow: boolean;
  previewBaseDate?: string; // YYYY-MM-DD
}

export type GoalMode = '올해' | '신년';

export interface AnnualGoal {
  id: string;
  text: string;
}

export interface MonthlyGoal {
  id: string;
  text: string;
}

export interface WeeklyGoal {
  id: string;
  text: string;
}

export type CalendarViewMode = "DAILY" | "MONTHLY";

// Weekly Review Types
export type WeeklyReviewQAnswer = "매우" | "조금" | "별로" | "전혀";

export type WeeklyGoalReviewItem = {
  weeklyGoalId: string;     // id from weeklyGoals
  checked: boolean;         // user checks if achieved
  selfRate: number;         // must be selected: 0..100 step 10
  difficultyNote?: string;  // optional note about what was difficult
};

export type WeeklyReview = {
  key: string;              // weekKey: "YYYY-MM-DD" (Monday date)
  weekKey: string;          // "YYYY-MM-DD" (Monday date) - same as key for consistency
  ownerYear: number;
  ownerMonth: number;       // 1..12

  // Derived snapshot values (optional but recommended for stable display):
  scheduleFillDays: number; // N (0..7): number of days with any checklist items
  scheduleFillRate: number; // 0..100 rounded
  dailyAvgRate: number;     // 0..100 rounded

  // Interactive weekly goal review:
  weeklyGoalReviews: WeeklyGoalReviewItem[]; // length = weeklyGoals count (2..3)

  // Expanded review sections:
  totalRate: number;        // computed when expanding (can be stored)
  bonusPoint: number;       // 0 / 10 / 20
  q1_timeLack?: WeeklyReviewQAnswer;
  q2_goalTooMuch?: WeeklyReviewQAnswer;
  q3_motivationUnclear?: WeeklyReviewQAnswer;
  q4_notSpecific?: WeeklyReviewQAnswer;

  selfFeedback?: string;
  satisfaction?: number;    // 1..5 (thumbs up rating)

  isSaved: boolean;         // when user clicks "피드백 저장하기"
  savedAt?: string;         // ISO
  updatedAt: string;        // ISO
};

export type WeeklyReviewsByKey = Record<string, WeeklyReview>;

// Monthly Review Types
export type MonthlyReviewQAnswer = "매우" | "조금" | "별로" | "전혀";

export type MonthlyGoalReviewItem = {
  monthlyGoalId: string;
  checked: boolean;
  selfRate: number;         // 0..100 step 10
  difficultyNote?: string;  // optional note about what was difficult
};

export type MonthlyReview = {
  key: string;              // "YYYY-MM"
  year: number;
  month: number;            // 1..12

  monthlyGoalReviews: MonthlyGoalReviewItem[];
  monthlyGoalAvg: number;
  monthlyWeeklyAvgRate: number;
  monthlyScheduleFillRate: number;  // 0..100 (월간 일정 작성률)
  bonusPoint: number;
  totalRate: number;

  q1?: MonthlyReviewQAnswer;
  q2?: MonthlyReviewQAnswer;
  q3?: MonthlyReviewQAnswer;
  q4?: MonthlyReviewQAnswer;

  selfFeedback?: string;
  satisfaction?: number;    // 1..5 (thumbs up rating)

  isSaved: boolean;
  savedAt?: string;
  updatedAt: string;
};

export type MonthlyReviewsByKey = Record<string, MonthlyReview>;

// Annual Review Types
export type AnnualReviewQAnswer = "매우" | "조금" | "별로" | "전혀";

export type AnnualGoalReviewItem = {
  annualGoalId: string;
  checked: boolean;
  selfRate: number;         // required (0..100 step 10)
  difficultyText?: string;  // optional
  satisfaction?: number;    // optional (1..5)
};

export type AnnualReview = {
  year: number;              // YYYY
  annualGoals: AnnualGoalReviewItem[]; // length 2 (if missing goals, store empty)
  annualScheduleFillRate: number;      // computed (0..100)
  q1?: AnnualReviewQAnswer;
  q2?: AnnualReviewQAnswer;
  q3?: AnnualReviewQAnswer;
  q4?: AnnualReviewQAnswer;
  selfFeedback?: string;
  isSaved: boolean;
  savedAt?: string;
  updatedAt: string;
};

export type AnnualReviewsByYear = Record<number, AnnualReview>;

// Weekly Review Prompt Types
export type WeeklyPromptState = {
  dismissedDate?: string;     // "YYYY-MM-DD" (system date) for "다음에요" click
  completedWeekKey?: string;  // weekKey (Monday date "YYYY-MM-DD") for which user clicked "결산하기"
  updatedAt: string;
};

// Monthly Review Prompt Types
export type MonthlyPromptState = {
  dismissedDate?: string;     // "YYYY-MM-DD" (system date) for "다음에요"
  completedMonthKey?: string; // "YYYY-MM" of the month being reviewed (previous month)
  updatedAt: string;
};

