import { useDailyStore } from '../../hooks/useDailyStore';
import { loadAnnualGoals, loadMonthlyGoals, loadWeeklyGoals } from '../../lib/goalStorage';
import { formatYearMonth } from '../../lib/goalDateUtils';
import AnnualGoalsHeader from './AnnualGoalsHeader';
import MonthCard from './MonthCard';

interface MonthlyViewProps {
  selectedYear: number;
  onDateClick: (date: string) => void;
  viewMode?: string; // viewMode 변경 감지를 위해 추가
  anchorMonth?: number; // 앵커 날짜의 월 (1-12)
}

export default function MonthlyView({ selectedYear, onDateClick, viewMode, anchorMonth }: MonthlyViewProps) {
  const store = useDailyStore();
  const annualGoals = loadAnnualGoals();
  const monthlyGoals = loadMonthlyGoals();
  const weeklyGoals = loadWeeklyGoals();

  const annualData = annualGoals[String(selectedYear)];


  return (
    <div className="px-4 pb-24">
      {/* 올해 목표 제목 및 연간 목표 - 상단 고정 */}
      <div 
        id="annual-goals-header" 
        className="sticky top-[60px] z-10 bg-gray-50 pb-4 pt-4 -mx-4 px-4"
      >
        {/* 올해 목표 제목 */}
        <div className="text-center mb-3">
          <h2 className="text-4xl font-extrabold gradient-text">
            <span style={{ fontSize: '0.7em' }}>✨</span> 올해 목표 <span style={{ fontSize: '0.7em' }}>✨</span>
          </h2>
        </div>

        {/* 연간 목표 헤더 */}
        <div className="mb-2">
          <AnnualGoalsHeader annualData={annualData} />
        </div>
      </div>

      {/* 12개월 카드 */}
      <div className="space-y-4">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((month) => {
          const yearMonth = formatYearMonth(selectedYear, month);
          const monthlyData = monthlyGoals[yearMonth];
          const monthlyGoalsList = monthlyData?.goals || [];

          return (
            <MonthCard
              key={month}
              month={month}
              selectedYear={selectedYear}
              monthlyGoals={monthlyGoalsList}
              weeklyGoals={weeklyGoals}
              dailyPlans={store.dailyPlans}
              onDateClick={onDateClick}
              initialExpanded={anchorMonth === month}
            />
          );
        })}
      </div>
    </div>
  );
}

