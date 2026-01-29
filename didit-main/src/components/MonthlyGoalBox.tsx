import { getSystemDate, getMonth } from '../lib/dateUtils';
import { loadGoalSettings, loadMonthlyGoals } from '../lib/goalStorage';
import { getYearFromYYYYMMDD, getMonthFromYYYYMMDD, formatYearMonth } from '../lib/goalDateUtils';

export default function MonthlyGoalBox() {
  const systemDate = getSystemDate();
  const month = getMonth(systemDate);
  
  // 저장된 월간 목표 불러오기
  const settings = loadGoalSettings();
  const monthlyGoals = loadMonthlyGoals();
  
  let goals: Array<{ id: string; text: string }> = [];
  
  if (settings) {
    const year = getYearFromYYYYMMDD(settings.effectiveBaseDate);
    const settingsMonth = getMonthFromYYYYMMDD(settings.effectiveBaseDate);
    const yearMonth = formatYearMonth(year, settingsMonth);
    const monthlyData = monthlyGoals[yearMonth];
    
    if (monthlyData?.goals) {
      goals = monthlyData.goals.map((g) => ({
        id: g.id,
        text: g.text,
      }));
    }
  }
  
  // 설정이 없거나 목표가 없으면 시스템 날짜 기준으로 표시
  const displayMonth = settings ? getMonthFromYYYYMMDD(settings.effectiveBaseDate) : month;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 py-2 px-3">
      <div className="flex items-center gap-4">
        <h2 className="text-3xl font-bold gradient-text flex-shrink-0">{displayMonth}월</h2>
        <div className="flex-1">
          {goals.length > 0 ? (
            <ul className="space-y-1">
              {goals.map((goal, index) => (
                <li key={goal.id} className="text-gray-700 font-bold text-lg">
                  {index + 1}. {goal.text}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-400 text-sm">큰 목표부터 먼저! 연간 목표를 세워보세요!</p>
          )}
        </div>
      </div>
    </div>
  );
}

