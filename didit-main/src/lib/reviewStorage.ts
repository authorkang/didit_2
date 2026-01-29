import type { WeeklyReviewsByKey, WeeklyReview, MonthlyReviewsByKey, MonthlyReview, AnnualReviewsByYear, AnnualReview } from '../types';

const WEEKLY_REVIEWS_KEY = 'didit.weeklyReviews';
const MONTHLY_REVIEWS_KEY = 'didit.monthlyReviews';
const ANNUAL_REVIEWS_KEY = 'didit.annualReviewByYear';

export const loadWeeklyReviews = (): WeeklyReviewsByKey => {
  try {
    const raw = localStorage.getItem(WEEKLY_REVIEWS_KEY);
    return raw ? (JSON.parse(raw) as WeeklyReviewsByKey) : {};
  } catch {
    return {};
  }
};

export const saveWeeklyReview = (review: WeeklyReview): void => {
  try {
    const all = loadWeeklyReviews();
    all[review.key] = review;
    localStorage.setItem(WEEKLY_REVIEWS_KEY, JSON.stringify(all));
  } catch (error) {
    console.error('Failed to save weekly review:', error);
  }
};

export const getWeeklyReview = (key: string): WeeklyReview | null => {
  const all = loadWeeklyReviews();
  return all[key] || null;
};

// Monthly Review Storage
export const loadMonthlyReviews = (): MonthlyReviewsByKey => {
  try {
    const raw = localStorage.getItem(MONTHLY_REVIEWS_KEY);
    return raw ? (JSON.parse(raw) as MonthlyReviewsByKey) : {};
  } catch {
    return {};
  }
};

export const saveMonthlyReview = (review: MonthlyReview): void => {
  try {
    const all = loadMonthlyReviews();
    all[review.key] = review;
    localStorage.setItem(MONTHLY_REVIEWS_KEY, JSON.stringify(all));
  } catch (error) {
    console.error('Failed to save monthly review:', error);
  }
};

export const getMonthlyReview = (key: string): MonthlyReview | null => {
  const all = loadMonthlyReviews();
  return all[key] || null;
};

// Annual Review Storage
export const loadAnnualReviews = (): AnnualReviewsByYear => {
  try {
    const raw = localStorage.getItem(ANNUAL_REVIEWS_KEY);
    return raw ? (JSON.parse(raw) as AnnualReviewsByYear) : {};
  } catch {
    return {};
  }
};

export const saveAnnualReview = (review: AnnualReview): void => {
  try {
    const all = loadAnnualReviews();
    all[review.year] = review;
    localStorage.setItem(ANNUAL_REVIEWS_KEY, JSON.stringify(all));
  } catch (error) {
    console.error('Failed to save annual review:', error);
  }
};

export const getAnnualReview = (year: number): AnnualReview | null => {
  const all = loadAnnualReviews();
  return all[year] || null;
};

