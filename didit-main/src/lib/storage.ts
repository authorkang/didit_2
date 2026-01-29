/**
 * localStorage 래퍼 함수들
 */

const UI_STATE_KEY = 'didit_uiState';
const DAILY_PLANS_KEY = 'didit.dailyPlans';
const DAILY_META_KEY = 'didit.dailyMeta';

export interface StoredUiState {
  viewDate: string;
  previewTomorrow: boolean;
  previewBaseDate?: string;
}

export interface StoredDailyPlans {
  [date: string]: {
    items: Array<{ id: string; text: string; checked: boolean; section?: string }>;
    finalizedAt?: string;
    updatedAt?: string;
  };
}

export const getUiState = (): StoredUiState | null => {
  try {
    const item = localStorage.getItem(UI_STATE_KEY);
    return item ? JSON.parse(item) : null;
  } catch {
    return null;
  }
};

export const setUiState = (state: StoredUiState): void => {
  try {
    localStorage.setItem(UI_STATE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error('Failed to save UI state:', error);
  }
};

export const getDailyPlans = (): StoredDailyPlans => {
  try {
    const item = localStorage.getItem(DAILY_PLANS_KEY);
    return item ? JSON.parse(item) : {};
  } catch {
    return {};
  }
};

export const setDailyPlans = (plans: StoredDailyPlans): void => {
  try {
    localStorage.setItem(DAILY_PLANS_KEY, JSON.stringify(plans));
  } catch (error) {
    console.error('Failed to save daily plans:', error);
  }
};

export interface StoredDailyMeta {
  lastSeenSystemDate: string;
}

export const getDailyMeta = (): StoredDailyMeta | null => {
  try {
    const item = localStorage.getItem(DAILY_META_KEY);
    return item ? JSON.parse(item) : null;
  } catch {
    return null;
  }
};

export const setDailyMeta = (meta: StoredDailyMeta): void => {
  try {
    localStorage.setItem(DAILY_META_KEY, JSON.stringify(meta));
  } catch (error) {
    console.error('Failed to save daily meta:', error);
  }
};

export const getDailyPlan = (date: string) => {
  const plans = getDailyPlans();
  return plans[date] || null;
};

export const setDailyPlan = (date: string, plan: StoredDailyPlans[string]): void => {
  const plans = getDailyPlans();
  plans[date] = plan;
  setDailyPlans(plans);
};

