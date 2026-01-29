import { formatDate, getSystemDate, parseDate, addDays, startOfWeek, endOfWeek, getSystemDateString } from './dateUtils';

export const formatDateYYYYMMDD = (date: Date): string => {
  return formatDate(date);
};

export const getSystemDateYYYYMMDD = (): string => {
  return formatDate(getSystemDate());
};

export const getNextYearJan1YYYYMMDD = (systemDate: Date): string => {
  const year = systemDate.getFullYear() + 1;
  return `${year}-01-01`;
};

export const getYearFromYYYYMMDD = (yyyyMmDd: string): number => {
  return parseDate(yyyyMmDd).getFullYear();
};

export const getMonthFromYYYYMMDD = (yyyyMmDd: string): number => {
  return parseDate(yyyyMmDd).getMonth() + 1; // 1~12
};

export const formatYearMonth = (year: number, month: number): string => {
  return `${year}-${String(month).padStart(2, '0')}`;
};

/**
 * effectiveBaseDate 기준으로 해당 월의 몇 번째 주인지 계산 (1~5)
 * 주는 월요일 시작, 일요일 종료
 * 월의 1일이 속한 주를 Week 1로 시작
 */
export const getWeekOfMonthByTodayMonth = (
  effectiveBaseDate: string
): number => {
  const date = parseDate(effectiveBaseDate);
  const year = date.getFullYear();
  const month = date.getMonth(); // 0-based

  // 해당 월의 1일
  const firstDay = new Date(year, month, 1);
  const firstDayOfWeek = firstDay.getDay(); // 0=일요일, 1=월요일, ...

  // 월요일 기준으로 조정 (월요일=0)
  // 1일이 월요일이면 offset=0, 화요일이면 offset=1, ..., 일요일이면 offset=6
  const mondayOffset = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;

  // 해당 날짜가 월의 몇 번째 주인지 계산
  // 1일부터 해당 날짜까지의 일수 + 1일의 월요일 오프셋을 7로 나눈 몫 + 1
  const dayOfMonth = date.getDate();
  const daysFromFirst = dayOfMonth - 1;
  const weekOfMonth = Math.floor((daysFromFirst + mondayOffset) / 7) + 1;

  // 최대 5주차로 제한
  return Math.min(weekOfMonth, 5);
};

export const formatWeeklyKey = (
  year: number,
  month: number,
  weekOfMonth: number
): string => {
  return `${year}-${String(month).padStart(2, '0')}-W${weekOfMonth}`;
};

/**
 * pad2: 2자리 숫자로 패딩
 */
export const pad2 = (n: number): string => {
  return String(n).padStart(2, '0');
};

/**
 * formatYYYYMM: YYYY-MM 형식으로 포맷
 */
export const formatYYYYMM = (year: number, month: number): string => {
  return formatYearMonth(year, month);
};

/**
 * formatYYYYMMDD: YYYY-MM-DD 형식으로 포맷
 */
export const formatYYYYMMDD = (date: Date): string => {
  return formatDate(date);
};

/**
 * getMondayOfWeekOfMonth: 주어진 연도, 월, 주차의 월요일 날짜를 반환
 * 주는 월요일 시작, 일요일 종료
 * 월의 1일이 속한 주를 Week 1로 시작
 */
export const getMondayOfWeekOfMonth = (
  year: number,
  month: number, // 1~12
  weekIndex: number // 1~5
): Date => {
  // 해당 월의 1일
  const firstDay = new Date(year, month - 1, 1); // month는 0-based
  const firstDayOfWeek = firstDay.getDay(); // 0=일요일, 1=월요일, ...

  // 월요일 기준으로 조정 (월요일=0)
  const mondayOffset = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;

  // Week 1의 월요일 = 1일 - mondayOffset
  // Week n의 월요일 = 1일 - mondayOffset + (n-1) * 7
  const daysToAdd = -mondayOffset + (weekIndex - 1) * 7;
  const monday = new Date(year, month - 1, 1 + daysToAdd);
  
  return monday;
};

/**
 * ============================================================
 * Week Ownership System (Monday-based weekKey)
 * ============================================================
 */

/**
 * Get Monday of the week containing the given date
 */
export const mondayOfWeek = (date: Date): Date => {
  return startOfWeek(date);
};

/**
 * Get Sunday of the week containing the given date
 */
export const sundayOfWeek = (date: Date): Date => {
  return endOfWeek(date);
};

/**
 * Get first day of month (1st day)
 */
export const firstDayOfMonth = (year: number, month: number): Date => {
  return new Date(year, month - 1, 1);
};

/**
 * Get last day of month
 */
export const lastDayOfMonth = (year: number, month: number): Date => {
  return new Date(year, month, 0); // day 0 = last day of previous month
};

/**
 * Get weekKey (Monday date) for a given date
 */
export const getWeekKey = (date: Date): string => {
  const monday = mondayOfWeek(date);
  return formatDate(monday);
};

/**
 * Get owner month of a week using 4-day majority rule
 * Returns the (year, month) that has >= 4 days in that week
 */
export const getOwnerMonthOfWeek = (weekKeyOrMondayDate: string | Date): { ownerYear: number; ownerMonth: number } => {
  const mondayDate = typeof weekKeyOrMondayDate === 'string' 
    ? parseDate(weekKeyOrMondayDate)
    : weekKeyOrMondayDate;
  
  // Count days in each (year, month)
  const counts: Record<string, number> = {};
  
  for (let i = 0; i < 7; i++) {
    const day = addDays(mondayDate, i);
    const year = day.getFullYear();
    const month = day.getMonth() + 1;
    const key = `${year}-${month}`;
    counts[key] = (counts[key] || 0) + 1;
  }
  
  // Find the (year, month) with count >= 4
  for (const [key, count] of Object.entries(counts)) {
    if (count >= 4) {
      const [year, month] = key.split('-').map(Number);
      return { ownerYear: year, ownerMonth: month };
    }
  }
  
  // Fallback (should never happen with 7 days)
  const year = mondayDate.getFullYear();
  const month = mondayDate.getMonth() + 1;
  return { ownerYear: year, ownerMonth: month };
};

/**
 * Get visual weeks for a month (all weeks that intersect the month)
 * Returns array of weekKeys (Monday dates)
 */
export const getVisualWeeksForMonth = (year: number, month: number): string[] => {
  const firstDay = firstDayOfMonth(year, month);
  const lastDay = lastDayOfMonth(year, month);
  
  const startMonday = mondayOfWeek(firstDay);
  const endSunday = sundayOfWeek(lastDay);
  const endMonday = mondayOfWeek(endSunday);
  
  const weekKeys: string[] = [];
  let currentMonday = new Date(startMonday);
  
  while (currentMonday <= endMonday) {
    weekKeys.push(formatDate(currentMonday));
    currentMonday = addDays(currentMonday, 7);
  }
  
  return weekKeys;
};

/**
 * Get owned weeks for a month (weeks whose ownerMonth == the given month)
 * Returns sorted array of weekKeys
 */
export const getOwnedWeeksForMonth = (year: number, month: number): string[] => {
  const visualWeeks = getVisualWeeksForMonth(year, month);
  
  return visualWeeks
    .filter(weekKey => {
      const owner = getOwnerMonthOfWeek(weekKey);
      return owner.ownerYear === year && owner.ownerMonth === month;
    })
    .sort(); // weekKeys are already in YYYY-MM-DD format, so string sort works
};

/**
 * Get week label for monthly calendar display
 * Returns "Week 0", "Week 1", "Week +1", etc.
 */
export const getWeekLabelForMonthlyCalendar = (
  displayedYear: number,
  displayedMonth: number,
  weekKey: string
): string => {
  const owner = getOwnerMonthOfWeek(weekKey);
  const mondayDate = parseDate(weekKey);
  
  // Check if week intersects displayed month
  const firstDay = firstDayOfMonth(displayedYear, displayedMonth);
  const lastDay = lastDayOfMonth(displayedYear, displayedMonth);
  const sundayDate = sundayOfWeek(mondayDate);
  
  const intersectsMonth = mondayDate <= lastDay && sundayDate >= firstDay;
  
  if (!intersectsMonth) {
    // Week doesn't intersect displayed month, shouldn't be shown
    return '';
  }
  
  // If owner is not the displayed month
  if (owner.ownerYear !== displayedYear || owner.ownerMonth !== displayedMonth) {
    const ownerDate = new Date(owner.ownerYear, owner.ownerMonth - 1, 1);
    const displayedDate = new Date(displayedYear, displayedMonth - 1, 1);
    
    if (ownerDate < displayedDate) {
      return 'Week 0 (지난 달 마지막 주에 귀속)';
    } else {
      return 'Week +1 (다음 달 첫 주에 귀속)';
    }
  }
  
  // Owner is the displayed month - find index among owned weeks
  const ownedWeeks = getOwnedWeeksForMonth(displayedYear, displayedMonth);
  const index = ownedWeeks.indexOf(weekKey);
  
  if (index === -1) {
    // Shouldn't happen, but fallback
    return 'Week ?';
  }
  
  return `Week ${index + 1}`;
};

/**
 * Get previous week key (7 days before)
 */
export const getPrevWeekKey = (weekKey: string): string => {
  const monday = parseDate(weekKey);
  const prevMonday = addDays(monday, -7);
  return formatDate(prevMonday);
};

/**
 * Get next week key (7 days after)
 */
export const getNextWeekKey = (weekKey: string): string => {
  const monday = parseDate(weekKey);
  const nextMonday = addDays(monday, 7);
  return formatDate(nextMonday);
};

/**
 * Check if a week is reviewable (systemDate >= sunday + 1 day)
 */
export const isWeekReviewable = (weekKey: string, systemDate?: string): boolean => {
  const monday = parseDate(weekKey);
  const sunday = sundayOfWeek(monday);
  const nextDay = addDays(sunday, 1);
  const nextDayStr = formatDate(nextDay);
  
  const currentDate = systemDate || getSystemDateString();
  return currentDate >= nextDayStr;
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


