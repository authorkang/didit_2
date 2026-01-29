import { useMemo } from 'react';
import { parseDate } from '../lib/dateUtils';
import { loadWeeklyGoals } from '../lib/goalStorage';
import { getWeekKey } from '../lib/goalDateUtils';
import { useUiState } from '../hooks/useUiState';

export default function WeeklyGoalBox() {
  const { uiState } = useUiState();
  const viewDateObj = parseDate(uiState.viewDate);
  
  // 저장된 주간 목표 불러오기 (weekKey 사용)
  const weeklyGoals = loadWeeklyGoals();
  const weeklyGoalsList = useMemo(() => {
    // viewDate를 기준으로 해당 주의 weekKey 계산
    const weekKey = getWeekKey(viewDateObj);
    const weeklyData = weeklyGoals[weekKey];
    
    if (weeklyData?.goals) {
      return weeklyData.goals
        .sort((a, b) => a.order - b.order)
        .map((g) => ({
          id: g.id,
          text: g.text,
        }));
    }
    
    return [];
  }, [viewDateObj, weeklyGoals]);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 py-2 px-3">
      <div className="flex items-center gap-4">
        <h2 className="text-3xl font-bold text-[#0cc0df] flex-shrink-0">이번 주</h2>
        <div className="flex-1">
          {weeklyGoalsList.length > 0 ? (
            <ul className="space-y-1">
              {weeklyGoalsList.map((goal, index) => (
                <li key={goal.id} className="text-gray-700 font-extrabold text-lg">
                  {index + 1}. {goal.text}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-400 text-sm">주간 목표를 세워보세요!</p>
          )}
        </div>
      </div>
    </div>
  );
}

