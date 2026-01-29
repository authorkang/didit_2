/**
 * 날짜 유틸리티 함수들
 */

export const formatDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const parseDate = (dateString: string): Date => {
  return new Date(dateString + 'T00:00:00');
};

export const addDays = (date: Date, days: number): Date => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

export const getSystemDate = (): Date => {
  return new Date();
};

export const getSystemDateString = (): string => {
  return formatDate(getSystemDate());
};

export const startOfWeek = (date: Date): Date => {
  const result = new Date(date);
  const day = result.getDay();
  const diff = result.getDate() - day + (day === 0 ? -6 : 1); // 월요일 시작
  result.setDate(diff);
  result.setHours(0, 0, 0, 0);
  return result;
};

export const endOfWeek = (date: Date): Date => {
  const start = startOfWeek(date);
  return addDays(start, 6); // 일요일
};

export const getDaysUntilSunday = (date: Date): number => {
  const end = endOfWeek(date);
  const diff = end.getTime() - date.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24)) + 1;
};

export const formatMonthDay = (date: Date): string => {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  return `${month}/${day}`;
};

export const getDayOfWeek = (date: Date): number => {
  const day = date.getDay();
  return day === 0 ? 6 : day - 1; // 월요일=0, 일요일=6
};

export const getDayName = (dayIndex: number): string => {
  const names = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
  return names[dayIndex];
};

export const getYear = (date: Date): number => {
  return date.getFullYear();
};

export const getMonth = (date: Date): number => {
  return date.getMonth() + 1;
};

