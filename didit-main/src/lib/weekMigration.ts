/**
 * Migration utilities for converting from YYYY-MM-Wn format to weekKey (YYYY-MM-DD) format
 */

import { parseDate, formatDate } from './dateUtils';
import { getMondayOfWeekOfMonth, getOwnerMonthOfWeek, getWeekKey } from './goalDateUtils';
import type { WeeklyGoalsByKey } from '../types/goals';
import type { WeeklyReviewsByKey } from '../types';

/**
 * Check if a key is in legacy format (YYYY-MM-Wn)
 */
export const isLegacyWeeklyKey = (key: string): boolean => {
  return /^\d{4}-\d{2}-W\d+$/.test(key);
};

/**
 * Convert legacy weekly key (YYYY-MM-Wn) to weekKey (YYYY-MM-DD)
 * Returns null if conversion is not possible
 */
export const convertLegacyWeeklyKeyToWeekKey = (legacyKey: string): string | null => {
  if (!isLegacyWeeklyKey(legacyKey)) {
    return null;
  }
  
  try {
    const match = legacyKey.match(/^(\d{4})-(\d{2})-W(\d+)$/);
    if (!match) return null;
    
    const year = parseInt(match[1], 10);
    const month = parseInt(match[2], 10);
    const weekOfMonth = parseInt(match[3], 10);
    
    if (weekOfMonth < 1 || weekOfMonth > 5) return null;
    
    // Get Monday of that week
    const monday = getMondayOfWeekOfMonth(year, month, weekOfMonth);
    return formatDate(monday);
  } catch {
    return null;
  }
};

/**
 * Migrate weekly goals from legacy format to weekKey format
 * Returns migrated data and a flag indicating if migration occurred
 */
export const migrateWeeklyGoals = (): { data: WeeklyGoalsByKey; migrated: boolean } => {
  const WEEKLY_GOALS_KEY = 'didit_weeklyGoals';
  
  try {
    const raw = localStorage.getItem(WEEKLY_GOALS_KEY);
    if (!raw) {
      return { data: {}, migrated: false };
    }
    
    const legacyData = JSON.parse(raw) as Record<string, any>;
    const migratedData: WeeklyGoalsByKey = {};
    let hasLegacy = false;
    
    for (const [key, value] of Object.entries(legacyData)) {
      if (isLegacyWeeklyKey(key)) {
        hasLegacy = true;
        const weekKey = convertLegacyWeeklyKeyToWeekKey(key);
        
        if (weekKey) {
          // Get owner month
          const owner = getOwnerMonthOfWeek(weekKey);
          
          // Migrate the data
          migratedData[weekKey] = {
            weekKey,
            ownerYear: owner.ownerYear,
            ownerMonth: owner.ownerMonth,
            goals: value.goals || [],
            updatedAt: value.updatedAt || new Date().toISOString(),
          };
        }
        // If conversion fails, skip (data is lost, but that's acceptable for migration)
      } else {
        // Already in new format or invalid - keep as is
        migratedData[key] = value;
      }
    }
    
    if (hasLegacy) {
      // Save migrated data
      localStorage.setItem(WEEKLY_GOALS_KEY, JSON.stringify(migratedData));
    }
    
    return { data: migratedData, migrated: hasLegacy };
  } catch (error) {
    console.error('Failed to migrate weekly goals:', error);
    return { data: {}, migrated: false };
  }
};

/**
 * Migrate weekly reviews from legacy format to weekKey format
 */
export const migrateWeeklyReviews = (): { data: WeeklyReviewsByKey; migrated: boolean } => {
  const WEEKLY_REVIEWS_KEY = 'didit.weeklyReviews';
  
  try {
    const raw = localStorage.getItem(WEEKLY_REVIEWS_KEY);
    if (!raw) {
      return { data: {}, migrated: false };
    }
    
    const legacyData = JSON.parse(raw) as Record<string, any>;
    const migratedData: WeeklyReviewsByKey = {};
    let hasLegacy = false;
    
    for (const [key, value] of Object.entries(legacyData)) {
      if (isLegacyWeeklyKey(key)) {
        hasLegacy = true;
        const weekKey = convertLegacyWeeklyKeyToWeekKey(key);
        
        if (weekKey) {
          // Get owner month
          const owner = getOwnerMonthOfWeek(weekKey);
          
          // Migrate the review
          migratedData[weekKey] = {
            ...value,
            key: weekKey,
            weekKey,
            ownerYear: owner.ownerYear,
            ownerMonth: owner.ownerMonth,
            // Remove old fields if they exist
            weekOfMonth: undefined,
            year: undefined,
            month: undefined,
          } as any;
        }
      } else {
        // Already in new format or invalid - keep as is
        migratedData[key] = value;
      }
    }
    
    if (hasLegacy) {
      // Save migrated data
      localStorage.setItem(WEEKLY_REVIEWS_KEY, JSON.stringify(migratedData));
    }
    
    return { data: migratedData, migrated: hasLegacy };
  } catch (error) {
    console.error('Failed to migrate weekly reviews:', error);
    return { data: {}, migrated: false };
  }
};

/**
 * Run all migrations on app start
 */
export const runMigrations = (): void => {
  const goalsResult = migrateWeeklyGoals();
  const reviewsResult = migrateWeeklyReviews();
  
  if (goalsResult.migrated || reviewsResult.migrated) {
    console.log('Weekly data migration completed:', {
      goals: goalsResult.migrated,
      reviews: reviewsResult.migrated,
    });
  }
};

