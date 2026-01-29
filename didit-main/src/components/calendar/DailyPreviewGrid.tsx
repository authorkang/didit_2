import { useMemo } from 'react';
import { Check } from 'lucide-react';
import { formatYYYYMMDD } from '../../lib/goalDateUtils';
import { formatMonthDay, addDays, getDayName, parseDate } from '../../lib/dateUtils';
import type { DailyPlansByDate } from '../../types';

interface DailyPreviewGridProps {
  weekKey: string; // YYYY-MM-DD (Monday date)
  selectedYear: number;
  month: number; // 1~12
  dailyPlans: DailyPlansByDate;
  onDateClick: (date: string) => void;
}

export default function DailyPreviewGrid({
  weekKey,
  selectedYear,
  month,
  dailyPlans,
  onDateClick,
}: DailyPreviewGridProps) {
  // 해당 주의 7일 날짜 배열 계산 (월요일~일요일)
  const weekDates = useMemo(() => {
    const monday = parseDate(weekKey);
    const dates: Date[] = [];
    for (let i = 0; i < 7; i++) {
      dates.push(addDays(monday, i));
    }
    return dates;
  }, [weekKey]);

  // 날짜가 현재 월에 속하는지 확인
  const isInCurrentMonth = (date: Date): boolean => {
    return date.getFullYear() === selectedYear && date.getMonth() + 1 === month;
  };

  return (
    <div className="grid grid-cols-7 gap-2">
      {weekDates.map((date, index) => {
        const dateString = formatYYYYMMDD(date);
        const plan = dailyPlans[dateString];
        const items = plan?.items || [];
        const isInMonth = isInCurrentMonth(date);
        const dayName = getDayName(index);

        return (
          <div
            key={dateString}
            onClick={() => onDateClick(dateString)}
            className={`bg-white rounded-lg border border-gray-200 p-2 cursor-pointer hover:border-[#0cc0df] hover:shadow-sm transition-all ${
              !isInMonth ? 'opacity-50' : ''
            }`}
          >
            {/* 날짜 라벨 */}
            <div className="text-xs font-medium text-gray-700 mb-1">
              {formatMonthDay(date)}
            </div>
            <div className="text-[10px] text-gray-400 mb-2">{dayName}</div>

            {/* 일정 작성 여부 체크표시 */}
            {items.length > 0 && (
              <div className="flex justify-center items-center mt-2">
                <Check className="w-5 h-5 text-green-600" strokeWidth={3} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

