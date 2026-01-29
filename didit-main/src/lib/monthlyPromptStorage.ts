import type { MonthlyPromptState } from '../types';

const MONTHLY_PROMPT_KEY = 'didit.homeMonthlyReviewPrompt';

export const loadMonthlyPromptState = (): MonthlyPromptState | null => {
  try {
    const raw = localStorage.getItem(MONTHLY_PROMPT_KEY);
    return raw ? (JSON.parse(raw) as MonthlyPromptState) : null;
  } catch {
    return null;
  }
};

export const saveMonthlyPromptState = (state: MonthlyPromptState): void => {
  try {
    localStorage.setItem(MONTHLY_PROMPT_KEY, JSON.stringify(state));
  } catch (error) {
    console.error('Failed to save monthly prompt state:', error);
  }
};

export const updateMonthlyDismissedDate = (date: string): void => {
  const current = loadMonthlyPromptState();
  const updated: MonthlyPromptState = {
    ...current,
    dismissedDate: date,
    updatedAt: new Date().toISOString(),
  };
  saveMonthlyPromptState(updated);
};

export const updateCompletedMonthKey = (monthKey: string): void => {
  const current = loadMonthlyPromptState();
  const updated: MonthlyPromptState = {
    ...current,
    completedMonthKey: monthKey,
    updatedAt: new Date().toISOString(),
  };
  saveMonthlyPromptState(updated);
};

