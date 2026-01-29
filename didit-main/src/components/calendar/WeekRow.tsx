import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { formatYYYYMMDD } from '../../lib/goalDateUtils';
import { formatMonthDay } from '../../lib/dateUtils';
import type { WeeklyGoalItem, MonthlyGoalItem } from '../../types/goals';
import type { DailyPlansByDate } from '../../types';
import DailyPreviewGrid from './DailyPreviewGrid';

interface WeekRowProps {
  weekKey: string; // YYYY-MM-DD (Monday date)
  weekLabel: string; // "Week 1", "Week 0 (...)", etc.
  selectedYear: number;
  month: number; // 1~12
  weeklyGoals: WeeklyGoalItem[];
  monthlyGoals: MonthlyGoalItem[];
  dailyPlans: DailyPlansByDate;
  onDateClick: (date: string) => void;
}

export default function WeekRow({
  weekKey,
  weekLabel,
  selectedYear,
  month,
  weeklyGoals,
  monthlyGoals,
  dailyPlans,
  onDateClick,
}: WeekRowProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  // weekLabel에서 괄호 안의 텍스트 분리
  const weekLabelMatch = weekLabel.match(/^(Week [0-9+]+)(\s*\([^)]+\))?$/);
  const weekLabelText = weekLabelMatch ? weekLabelMatch[1] : weekLabel;
  const weekLabelNote = weekLabelMatch ? weekLabelMatch[2]?.replace(/[()]/g, '') : null;

  // 주간 목표 라벨 생성
  const getWeeklyGoalLabel = (weeklyGoal: WeeklyGoalItem): string => {
    const monthlyGoal = monthlyGoals.find((mg) => mg.id === weeklyGoal.monthlyGoalId);
    if (!monthlyGoal) return weeklyGoal.text;
    if (monthlyGoal.linkType === 'FREE') return `자유 - ${weeklyGoal.text}`;
    return `${monthlyGoal.text} - ${weeklyGoal.text}`;
  };

  return (
    <div className="bg-gray-50 rounded-lg border border-gray-200 p-3">
      {/* Week 헤더 */}
      <div className="flex items-center justify-between rounded p-2 -m-2">
        <div className="flex items-center gap-3 flex-1">
          <span className="text-sm font-bold text-gray-800">{weekLabelText}</span>
          <div className="flex-1">
            {weeklyGoals.length > 0 ? (
              <div className="space-y-0.5">
                {weeklyGoals
                  .sort((a, b) => a.order - b.order)
                  .map((goal) => (
                    <div key={goal.id} className="text-xs text-gray-600">
                      {getWeeklyGoalLabel(goal)}
                    </div>
                  ))}
              </div>
            ) : (
              <p className="text-xs text-gray-400">비어있음</p>
            )}
          </div>
        </div>
      </div>

      {/* 펼친 상태: 7일 그리드 */}
      {isExpanded && (
        <div className="mt-3">
          <DailyPreviewGrid
            weekKey={weekKey}
            selectedYear={selectedYear}
            month={month}
            dailyPlans={dailyPlans}
            onDateClick={onDateClick}
          />
          {/* 괄호 안의 텍스트를 일간 카드 아래에 표시 */}
          {weekLabelNote && (
            <p className="text-xs text-gray-400 mt-2 text-center">({weekLabelNote})</p>
          )}
        </div>
      )}
    </div>
  );
}

