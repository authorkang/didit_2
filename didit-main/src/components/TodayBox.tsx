import { useMemo } from 'react';
import { useUiState } from '../hooks/useUiState';
import { useDailyStore } from '../hooks/useDailyStore';
import {
  parseDate,
  formatMonthDay,
  getDayOfWeek,
  getDayName,
  getDaysUntilSunday,
  getSystemDateString,
} from '../lib/dateUtils';
import { loadWeeklyGoals } from '../lib/goalStorage';
import { getWeekKey } from '../lib/goalDateUtils';
import ChecklistEditor from './ChecklistEditor';
import CompletionBar, { getCompletionRate } from './CompletionBar';

export default function TodayBox() {
  const { uiState, finalizeToday, returnToToday } = useUiState();
  const store = useDailyStore();

  const systemDate = getSystemDateString();
  const viewDateObj = parseDate(uiState.viewDate);
  const isToday = uiState.viewDate === systemDate;

  // 주간 D-day 계산
  const daysUntilSunday = useMemo(() => {
    return getDaysUntilSunday(viewDateObj);
  }, [uiState.viewDate]);

  // 요일 인덱스
  const dayOfWeekIndex = getDayOfWeek(viewDateObj);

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

  // useDailyStore에서 plan 가져오기
  const plan = store.getPlan(uiState.viewDate);
  const items = plan?.items || [];
  
  // 목표 달성률 계산
  const completionRate = getCompletionRate(items);

  // 안내 문구 및 버튼 상태 결정
  const shouldShowEmptyMessage = isToday && !uiState.previewTomorrow && items.length === 0;
  const shouldShowPreviewMessage = uiState.previewTomorrow && items.length === 0;
  const canFinalize = isToday && !uiState.previewTomorrow && store.canFinalize(uiState.viewDate);
  const shouldShowReturnButton = uiState.previewTomorrow;
  const shouldShowFinalizeButton = isToday && !uiState.previewTomorrow;

  const handleFinalize = () => {
    if (!canFinalize) return;
    store.finalizeDay(uiState.viewDate);
    finalizeToday();
  };

  const handleReturnToToday = () => {
    if (!shouldShowReturnButton) return;
    returnToToday();
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 space-y-4">
      {/* (B) 날짜/요일 영역 */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-[#0cc0df]">TODAY</h2>
          <p className="text-sm font-bold text-[#0cc0df] mt-1">{formatMonthDay(viewDateObj)}</p>
        </div>
        <div className="flex gap-1">
          {[0, 1, 2, 3, 4, 5, 6].map((dayIndex) => {
            const isActive = dayIndex === dayOfWeekIndex;
            return (
              <div
                key={dayIndex}
                className={`w-8 h-8 flex items-center justify-center text-xs font-medium rounded ${
                  isActive
                    ? 'bg-[#0cc0df] text-white font-bold'
                    : 'text-gray-400'
                }`}
              >
                {getDayName(dayIndex).slice(0, 3)}
              </div>
            );
          })}
        </div>
      </div>

      {/* (A) 주간 목표 달성까지 D-day */}
      <div className="bg-[#0cc0df] bg-opacity-20 rounded-2xl p-3">
        <div className="text-center">
          <p className="text-gray-700 text-[12px] mb-1 font-medium">
            주간 목표 달성까지 이제 {daysUntilSunday}일 남았어요!
          </p>
          {weeklyGoalsList.length > 0 ? (
            <ul className="space-y-0.5">
              {weeklyGoalsList.map((goal) => (
                <li key={goal.id} className="text-gray-700 font-bold text-sm flex items-center justify-center">
                  <span className="text-gray-400 mr-2">✓</span>
                  {goal.text}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-500 text-sm">
              이번 한 주는 어떤 걸 해볼까요?<br />
              주간 목표를 작성해 주세요!
            </p>
          )}
        </div>
      </div>

      {/* 안내 문구 - 체크리스트 바로 위 */}
      {shouldShowEmptyMessage && (
        <p className="text-base font-bold gradient-text text-center">
          오늘 할 일 두 가지만 정해볼까요?
        </p>
      )}

      {shouldShowPreviewMessage && (
        <p className="text-base font-bold gradient-text text-center">
          오늘도 한 칸 전진! 내일은 뭘 해볼까요?
        </p>
      )}

      {/* (C) 체크리스트 편집 영역 */}
      <ChecklistEditor
        items={items}
        isEditable={isToday || uiState.previewTomorrow}
        onAddItem={(section) => store.addItem(uiState.viewDate, section)}
        onUpdateItem={(itemId, updates) => {
          if (updates.text !== undefined) {
            store.updateItemText(uiState.viewDate, itemId, updates.text);
          }
          if (updates.checked !== undefined) {
            store.toggleItemChecked(uiState.viewDate, itemId);
          }
        }}
        onDeleteItem={(itemId) => store.removeItem(uiState.viewDate, itemId)}
      />

      {/* 일간 달성률 */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">일간 달성률</span>
          <span className="text-sm font-medium text-gray-700">
            {completionRate.percent}%
          </span>
        </div>
        <CompletionBar
          percent={completionRate.percent}
          filledCells={completionRate.filledCells}
        />
      </div>

      {/* (D) 하단 버튼 영역 */}
      {shouldShowPreviewMessage && (
        <div className="pt-2 border-t border-gray-100">
          <div className="gradient-border-rounded">
            <button
              onClick={handleReturnToToday}
              className="w-full py-3 text-gray-700 font-medium hover:bg-gray-50"
            >
              오늘로 돌아가기
            </button>
          </div>
        </div>
      )}

      {shouldShowFinalizeButton && (
        <div className="pt-2 border-t border-gray-100">
          <div className="gradient-border-rounded">
            <button
              onClick={handleFinalize}
              disabled={!canFinalize}
              className={`w-full py-3 font-medium ${
                canFinalize
                  ? 'text-gray-700 hover:bg-gray-50'
                  : 'text-gray-400 cursor-not-allowed'
              }`}
            >
              하루 마무리하기
            </button>
          </div>
        </div>
      )}

      {shouldShowReturnButton && items.length > 0 && (
        <div className="pt-2 border-t border-gray-100">
          <div className="gradient-border-rounded">
            <button
              onClick={handleReturnToToday}
              className="w-full py-3 text-gray-700 font-medium hover:bg-gray-50"
            >
              오늘로 돌아가기
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
