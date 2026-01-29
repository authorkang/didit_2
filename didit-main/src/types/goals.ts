export type GoalMode = 'THIS_YEAR' | 'NEW_YEAR';

export type GoalSettings = {
  goalMode: GoalMode;
  effectiveBaseDate: string; // YYYY-MM-DD
  updatedAt: string; // ISO
};

export type AnnualDeadline =
  | 'MONTH_END'
  | 'MIN_N_PER_MONTH_OR_WEEK'
  | 'YEAR_END';

export type AnnualGoalItem = {
  id: string;
  deadline: AnnualDeadline;
  text: string;
};

export type AnnualGoalsByYear = Record<
  string,
  {
    year: number;
    goals: [AnnualGoalItem, AnnualGoalItem];
    updatedAt: string; // ISO
  }
>;

export type MonthlyLinkType = 'ANNUAL_1' | 'ANNUAL_2' | 'FREE';

export type MonthlyGoalItem = {
  id: string; // uuid
  text: string; // required
  linkType: MonthlyLinkType; // required
};

export type MonthlyGoalsByYearMonth = Record<
  string, // YYYY-MM
  {
    year: number;
    month: number; // 1~12
    goals: MonthlyGoalItem[]; // 2~3개
    updatedAt: string; // ISO
  }
>;

export type WeeklyGoalItem = {
  id: string; // uuid
  monthlyGoalId: string; // required (select value)
  text: string; // required
  order: number; // 1..3 (표시 순서)
};

export type WeeklyGoalsByKey = Record<
  string, // weekKey: YYYY-MM-DD (Monday date)
  {
    weekKey: string; // YYYY-MM-DD (Monday date)
    ownerYear: number;
    ownerMonth: number; // 1~12
    goals: WeeklyGoalItem[]; // 2~3개
    updatedAt: string; // ISO
  }
>;


