import { addDays, formatDate, parseDate, getSystemDateString } from './dateUtils';
import { getMondayOfWeekOfMonth, mondayOfWeek, sundayOfWeek, isWeekReviewable } from './goalDateUtils';
import { getCompletionRate } from '../components/CompletionBar';
import type { DailyPlansByDate, DailyItem } from '../types';

/**
 * Get the 7 dates (Mon-Sun) for a given week (legacy - using year/month/weekIndex)
 */
export const getWeekDates = (
  year: number,
  month: number,
  weekIndex: number
): Date[] => {
  const monday = getMondayOfWeekOfMonth(year, month, weekIndex);
  const dates: Date[] = [];
  for (let i = 0; i < 7; i++) {
    dates.push(addDays(monday, i));
  }
  return dates;
};

/**
 * Get the 7 dates (Mon-Sun) for a given weekKey
 */
export const getWeekDatesFromWeekKey = (weekKey: string): Date[] => {
  const monday = parseDate(weekKey);
  const dates: Date[] = [];
  for (let i = 0; i < 7; i++) {
    dates.push(addDays(monday, i));
  }
  return dates;
};

/**
 * Check if a week is active (can be reviewed) (legacy - using year/month/weekIndex)
 */
export const isWeekActive = (
  year: number,
  month: number,
  weekIndex: number
): boolean => {
  const weekDates = getWeekDates(year, month, weekIndex);
  const sunday = weekDates[6]; // Last day of week
  const weekEndDate = formatDate(sunday);
  const systemDate = getSystemDateString();
  const nextDay = addDays(sunday, 1);
  const nextDayStr = formatDate(nextDay);
  
  return systemDate >= nextDayStr;
};

/**
 * Calculate daily completion percent for a date
 */
export const getDailyCompletionPercent = (
  items: DailyItem[]
): number => {
  if (items.length === 0) return 0;
  const { percent } = getCompletionRate(items);
  return percent;
};

/**
 * Calculate schedule fill rate (days with items / total days in target month)
 * Only counts days that belong to the specified month
 */
export const getScheduleFillRate = (
  weekDates: Date[],
  dailyPlans: DailyPlansByDate,
  targetMonth?: number // 1-based month (1=January)
): { fillDays: number; fillRate: number; totalDaysInMonth: number } => {
  // If no targetMonth provided, count all 7 days
  const datesInMonth = targetMonth !== undefined
    ? weekDates.filter(d => d.getMonth() + 1 === targetMonth)
    : weekDates;
  
  const totalDaysInMonth = datesInMonth.length;
  if (totalDaysInMonth === 0) {
    return { fillDays: 0, fillRate: 0, totalDaysInMonth: 0 };
  }
  
  let fillDays = 0;
  datesInMonth.forEach((date) => {
    const dateStr = formatDate(date);
    const plan = dailyPlans[dateStr];
    if (plan && plan.items.length > 0) {
      fillDays++;
    }
  });
  const fillRate = Math.round((fillDays / totalDaysInMonth) * 100);
  return { fillDays, fillRate, totalDaysInMonth };
};

/**
 * Calculate daily average completion rate
 * Only considers days that belong to the specified month
 */
export const getDailyAvgRate = (
  weekDates: Date[],
  dailyPlans: DailyPlansByDate,
  targetMonth?: number // 1-based month (1=January)
): number => {
  // If no targetMonth provided, consider all 7 days
  const datesInMonth = targetMonth !== undefined
    ? weekDates.filter(d => d.getMonth() + 1 === targetMonth)
    : weekDates;
  
  const rates: number[] = [];
  datesInMonth.forEach((date) => {
    const dateStr = formatDate(date);
    const plan = dailyPlans[dateStr];
    if (plan && plan.items.length > 0) {
      const percent = getDailyCompletionPercent(plan.items);
      rates.push(percent);
    }
  });
  
  if (rates.length === 0) return 0;
  const sum = rates.reduce((a, b) => a + b, 0);
  return Math.round(sum / rates.length);
};

/**
 * Get color for completion percent
 */
export const getCompletionColor = (percent: number): string => {
  if (percent >= 60) return 'text-green-600';
  if (percent >= 30) return 'text-gray-600';
  return 'text-orange-600';
};

