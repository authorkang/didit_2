import type { WeeklyPromptState } from '../types';

const WEEKLY_PROMPT_KEY = 'didit.homeWeeklyReviewPrompt';

export const loadWeeklyPromptState = (): WeeklyPromptState | null => {
  try {
    const raw = localStorage.getItem(WEEKLY_PROMPT_KEY);
    return raw ? (JSON.parse(raw) as WeeklyPromptState) : null;
  } catch {
    return null;
  }
};

export const saveWeeklyPromptState = (state: WeeklyPromptState): void => {
  try {
    localStorage.setItem(WEEKLY_PROMPT_KEY, JSON.stringify(state));
  } catch (error) {
    console.error('Failed to save weekly prompt state:', error);
  }
};

export const updateDismissedDate = (date: string): void => {
  const current = loadWeeklyPromptState();
  const updated: WeeklyPromptState = {
    ...current,
    dismissedDate: date,
    updatedAt: new Date().toISOString(),
  };
  saveWeeklyPromptState(updated);
};

export const updateCompletedWeekKey = (weekKey: string): void => {
  const current = loadWeeklyPromptState();
  const updated: WeeklyPromptState = {
    ...current,
    completedWeekKey: weekKey,
    updatedAt: new Date().toISOString(),
  };
  saveWeeklyPromptState(updated);
};

