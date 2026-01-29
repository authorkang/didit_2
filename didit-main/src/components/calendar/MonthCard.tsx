import { useState, useMemo, useEffect } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { formatYearMonth, getVisualWeeksForMonth, getWeekLabelForMonthlyCalendar } from '../../lib/goalDateUtils';
import type { MonthlyGoalItem, WeeklyGoalsByKey } from '../../types/goals';
import type { DailyPlansByDate } from '../../types';
import WeekRow from './WeekRow';

interface MonthCardProps {
  month: number; // 1~12
  selectedYear: number;
  monthlyGoals: MonthlyGoalItem[];
  weeklyGoals: WeeklyGoalsByKey;
  dailyPlans: DailyPlansByDate;
  onDateClick: (date: string) => void;
  initialExpanded?: boolean; // 초기 펼침 상태
}

export default function MonthCard({
  month,
  selectedYear,
  monthlyGoals,
  weeklyGoals,
  dailyPlans,
  onDateClick,
  initialExpanded = false,
}: MonthCardProps) {
  const [isExpanded, setIsExpanded] = useState(initialExpanded);
  
  // initialExpanded가 변경되면 상태 업데이트
  useEffect(() => {
    if (initialExpanded) {
      setIsExpanded(true);
    }
  }, [initialExpanded]);

  // Get visual weeks for this month (4-6 weeks)
  const visualWeeks = useMemo(() => {
    return getVisualWeeksForMonth(selectedYear, month);
  }, [selectedYear, month]);

  return (
    <div id={`month-card-${month}`} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
      {/* 월 헤더와 펼치기 버튼 */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 pr-4">
          <h3 className="text-2xl font-bold text-[#0cc0df] mb-2 text-center">{month}월</h3>
          {/* 월간 목표 (텍스트만, 테두리 없음) */}
          {monthlyGoals.length > 0 ? (
            <div className="space-y-1 text-center">
              {monthlyGoals.map((goal, index) => (
                <div key={goal.id} className="text-xl font-bold text-gray-700">
                  {index + 1}. {goal.text}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400 text-xl text-center">비어있음</p>
          )}
        </div>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-gray-400 hover:text-gray-600 flex-shrink-0 mt-1"
          aria-label={isExpanded ? '접기' : '펼치기'}
        >
          {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </button>
      </div>

      {/* 펼친 상태: Visual weeks (4-6 weeks) */}
      {isExpanded && (
        <div className="space-y-3 mt-3">
          {visualWeeks.map((weekKey) => {
            const weeklyData = weeklyGoals[weekKey];
            const weekLabel = getWeekLabelForMonthlyCalendar(selectedYear, month, weekKey);

            return (
              <WeekRow
                key={weekKey}
                weekKey={weekKey}
                weekLabel={weekLabel}
                selectedYear={selectedYear}
                month={month}
                weeklyGoals={weeklyData?.goals || []}
                monthlyGoals={monthlyGoals}
                dailyPlans={dailyPlans}
                onDateClick={onDateClick}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

