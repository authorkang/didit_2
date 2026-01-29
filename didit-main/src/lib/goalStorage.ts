import type {
  AnnualGoalsByYear,
  GoalSettings,
  MonthlyGoalsByYearMonth,
  WeeklyGoalsByKey,
} from '../types/goals';

const GOAL_SETTINGS_KEY = 'didit_goalSettings';
const ANNUAL_GOALS_KEY = 'didit_annualGoals';
const MONTHLY_GOALS_KEY = 'didit_monthlyGoals';
const WEEKLY_GOALS_KEY = 'didit_weeklyGoals';

export const loadGoalSettings = (): GoalSettings | null => {
  try {
    const raw = localStorage.getItem(GOAL_SETTINGS_KEY);
    return raw ? (JSON.parse(raw) as GoalSettings) : null;
  } catch {
    return null;
  }
};

export const saveGoalSettings = (settings: GoalSettings): void => {
  try {
    localStorage.setItem(GOAL_SETTINGS_KEY, JSON.stringify(settings));
  } catch (error) {
    console.error('Failed to save goal settings:', error);
  }
};

export const loadAnnualGoals = (): AnnualGoalsByYear => {
  try {
    const raw = localStorage.getItem(ANNUAL_GOALS_KEY);
    return raw ? (JSON.parse(raw) as AnnualGoalsByYear) : {};
  } catch {
    return {};
  }
};

export const saveAnnualGoals = (data: AnnualGoalsByYear): void => {
  try {
    localStorage.setItem(ANNUAL_GOALS_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Failed to save annual goals:', error);
  }
};

export const loadMonthlyGoals = (): MonthlyGoalsByYearMonth => {
  try {
    const raw = localStorage.getItem(MONTHLY_GOALS_KEY);
    return raw ? (JSON.parse(raw) as MonthlyGoalsByYearMonth) : {};
  } catch {
    return {};
  }
};

export const saveMonthlyGoals = (data: MonthlyGoalsByYearMonth): void => {
  try {
    localStorage.setItem(MONTHLY_GOALS_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Failed to save monthly goals:', error);
  }
};

export const loadWeeklyGoals = (): WeeklyGoalsByKey => {
  try {
    const raw = localStorage.getItem(WEEKLY_GOALS_KEY);
    return raw ? (JSON.parse(raw) as WeeklyGoalsByKey) : {};
  } catch {
    return {};
  }
};

export const saveWeeklyGoals = (data: WeeklyGoalsByKey): void => {
  try {
    localStorage.setItem(WEEKLY_GOALS_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Failed to save weekly goals:', error);
  }
};


