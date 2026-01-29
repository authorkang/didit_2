import { useState, useEffect, useRef } from 'react';
import WeeklyReviewPrompt from './WeeklyReviewPrompt';
import MonthlyReviewPrompt from './MonthlyReviewPrompt';
import { loadWeeklyPromptState } from '../lib/weeklyPromptStorage';
import { loadMonthlyPromptState } from '../lib/monthlyPromptStorage';
import { loadGoalSettings } from '../lib/goalStorage';
import { getSystemDateString, parseDate, addDays, formatDate } from '../lib/dateUtils';
import { getWeekKey, mondayOfWeek, formatYearMonth } from '../lib/goalDateUtils';

/**
 * Manages popup queue with priority:
 * 1. Weekly prompt (highest priority)
 * 2. Monthly prompt
 * 
 * Only one popup is shown at a time.
 * When a popup closes, the next eligible popup is shown.
 */
export default function HomePopupQueue() {
  const [showWeekly, setShowWeekly] = useState(false);
  const [showMonthly, setShowMonthly] = useState(false);
  const hasCheckedRef = useRef(false);

  useEffect(() => {
    if (hasCheckedRef.current) return;
    hasCheckedRef.current = true;

    // Check eligibility for both popups
    const checkEligibility = () => {
      const settings = loadGoalSettings();
      if (!settings || settings.goalMode !== 'THIS_YEAR') {
        return { weekly: false, monthly: false };
      }

      const systemDate = getSystemDateString();
      const systemDateObj = parseDate(systemDate);

      // Check weekly eligibility
      let weeklyEligible = false;
      const currentWeekKey = getWeekKey(systemDateObj);
      const currentMonday = mondayOfWeek(systemDateObj);
      const previousMonday = addDays(currentMonday, -7);
      const previousWeekKey = formatDate(previousMonday);
      const weeklyPromptState = loadWeeklyPromptState();
      if (
        !weeklyPromptState?.completedWeekKey ||
        weeklyPromptState.completedWeekKey !== previousWeekKey
      ) {
        if (weeklyPromptState?.dismissedDate !== systemDate) {
          weeklyEligible = true;
        }
      }

      // Check monthly eligibility
      let monthlyEligible = false;
      const dayOfMonth = systemDateObj.getDate();
      if (dayOfMonth >= 1 && dayOfMonth <= 7) {
        // Calculate previous month
        let prevYear = systemDateObj.getFullYear();
        let prevMonth = systemDateObj.getMonth();
        if (prevMonth === 0) {
          prevMonth = 12;
          prevYear -= 1;
        }
        const targetMonthKey = formatYearMonth(prevYear, prevMonth);
        const monthlyPromptState = loadMonthlyPromptState();
        if (
          !monthlyPromptState?.completedMonthKey ||
          monthlyPromptState.completedMonthKey !== targetMonthKey
        ) {
          if (monthlyPromptState?.dismissedDate !== systemDate) {
            monthlyEligible = true;
          }
        }
      }

      return { weekly: weeklyEligible, monthly: monthlyEligible };
    };

    const { weekly, monthly } = checkEligibility();

    // Show weekly first if eligible (higher priority)
    if (weekly) {
      setShowWeekly(true);
    } else if (monthly) {
      // Only show monthly if weekly is not eligible
      setShowMonthly(true);
    }
  }, []);

  const handleWeeklyClose = () => {
    setShowWeekly(false);
    // After weekly closes, check if monthly should show
    const systemDate = getSystemDateString();
    const systemDateObj = parseDate(systemDate);
    const dayOfMonth = systemDateObj.getDate();
    
    if (dayOfMonth >= 1 && dayOfMonth <= 7) {
      // Check monthly eligibility again
      let prevYear = systemDateObj.getFullYear();
      let prevMonth = systemDateObj.getMonth();
      if (prevMonth === 0) {
        prevMonth = 12;
        prevYear -= 1;
      }
      const targetMonthKey = formatYearMonth(prevYear, prevMonth);
      const monthlyPromptState = loadMonthlyPromptState();
      
      if (
        !monthlyPromptState?.completedMonthKey ||
        monthlyPromptState.completedMonthKey !== targetMonthKey
      ) {
        if (monthlyPromptState?.dismissedDate !== systemDate) {
          setTimeout(() => {
            setShowMonthly(true);
          }, 100); // Small delay to ensure smooth transition
        }
      }
    }
  };

  const handleMonthlyClose = () => {
    setShowMonthly(false);
  };

  return (
    <>
      {showWeekly && <WeeklyReviewPrompt onClose={handleWeeklyClose} />}
      {showMonthly && !showWeekly && <MonthlyReviewPrompt onClose={handleMonthlyClose} />}
    </>
  );
}
