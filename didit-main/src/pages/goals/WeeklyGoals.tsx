import { useMemo, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import GoalProcessIndicator from '../../components/GoalProcessIndicator';
import {
  loadGoalSettings,
  loadMonthlyGoals,
  loadWeeklyGoals,
  saveWeeklyGoals,
} from '../../lib/goalStorage';
import {
  getYearFromYYYYMMDD,
  getMonthFromYYYYMMDD,
  formatYearMonth,
  getOwnedWeeksForMonth,
  getWeekKey,
  getOwnerMonthOfWeek,
} from '../../lib/goalDateUtils';
import { getSystemDate } from '../../lib/dateUtils';
import type { WeeklyGoalItem, MonthlyGoalItem } from '../../types/goals';

function nowIso() {
  return new Date().toISOString();
}

function uuid() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function ensureSettings() {
  const existing = loadGoalSettings();
  if (!existing) {
    throw new Error('Goal settings not found');
  }
  return existing;
}

export default function WeeklyGoalsPage() {
  const navigate = useNavigate();
  const settings = ensureSettings();
  const monthlyGoals = loadMonthlyGoals();
  const weeklyGoals = loadWeeklyGoals();

  const year = getYearFromYYYYMMDD(settings.effectiveBaseDate);
  const month = getMonthFromYYYYMMDD(settings.effectiveBaseDate);

  // Get owned weeks for this month
  const ownedWeeks = useMemo(() => {
    return getOwnedWeeksForMonth(year, month);
  }, [year, month]);

  // Find active week (current week based on systemDate)
  const activeWeekKey = useMemo(() => {
    const systemDate = getSystemDate();
    return getWeekKey(systemDate);
  }, []);

  // Find which owned week index is active (or first week if none)
  const activeWeekIndex = useMemo(() => {
    const index = ownedWeeks.indexOf(activeWeekKey);
    return index >= 0 ? index : 0;
  }, [ownedWeeks, activeWeekKey]);

  const activeWeekKeyForEditing = ownedWeeks[activeWeekIndex] || ownedWeeks[0] || '';

  // 활성 월의 월간 목표 로드
  const yearMonth = formatYearMonth(year, month);
  const monthlyData = monthlyGoals[yearMonth];
  const monthlyGoalsList = monthlyData?.goals || [];

  // 필수 월간 목표 ID 목록 (FREE 제외)
  const requiredMonthlyIds = useMemo(() => {
    return monthlyGoalsList
      .filter((g) => g.linkType !== 'FREE')
      .map((g) => g.id);
  }, [monthlyGoalsList]);

  // 활성 주차의 주간 목표 로드
  const existingWeekly = weeklyGoals[activeWeekKeyForEditing];

  const [activeGoals, setActiveGoals] = useState<
    Array<Omit<WeeklyGoalItem, 'order'> & { order: number }>
  >(
    existingWeekly?.goals.map((g, idx) => ({
      ...g,
      order: idx + 1,
    })) || []
  );

  // Save 활성화 조건 검증
  const canSave = useMemo(() => {
    // 조건 A: 목표 개수 2~3개
    if (activeGoals.length < 2 || activeGoals.length > 3) {
      return false;
    }

    // 조건 B: 각 목표 입력 필수
    for (const goal of activeGoals) {
      if (!goal.monthlyGoalId || !goal.text.trim()) {
        return false;
      }
    }

    // 조건 C: 필수 월간 목표 연결 검증
    const selectedMonthlyIds = activeGoals.map((g) => g.monthlyGoalId);
    for (const requiredId of requiredMonthlyIds) {
      if (!selectedMonthlyIds.includes(requiredId)) {
        return false;
      }
    }

    return true;
  }, [activeGoals, requiredMonthlyIds]);

  // 에러 메시지
  const errorMessage = useMemo(() => {
    if (activeGoals.length < 2) {
      return '주간 목표는 최소 2개 이상 작성해야 해요.';
    }
    if (activeGoals.length > 3) {
      return '주간 목표는 최대 3개까지 작성할 수 있어요.';
    }

    for (const goal of activeGoals) {
      if (!goal.monthlyGoalId) {
        return '모든 목표의 월간 목표 연결을 선택해주세요.';
      }
      if (!goal.text.trim()) {
        return '모든 목표의 텍스트를 입력해주세요.';
      }
    }

    const selectedMonthlyIds = activeGoals.map((g) => g.monthlyGoalId);
    for (const requiredId of requiredMonthlyIds) {
      if (!selectedMonthlyIds.includes(requiredId)) {
        return '자유를 제외한 모든 월간 목표가 주간 목표에 최소 한 번씩 연결되어야 해요.';
      }
    }

    return null;
  }, [activeGoals, requiredMonthlyIds]);

  const addGoal = () => {
    if (activeGoals.length >= 3) return;
    setActiveGoals([
      ...activeGoals,
      {
        id: uuid(),
        monthlyGoalId: '',
        text: '',
        order: activeGoals.length + 1,
      },
    ]);
  };

  const removeGoal = (id: string) => {
    const newGoals = activeGoals
      .filter((g) => g.id !== id)
      .map((g, idx) => ({ ...g, order: idx + 1 }));
    setActiveGoals(newGoals);
  };

  const updateGoal = (
    id: string,
    updates: Partial<Omit<WeeklyGoalItem, 'order'> & { order: number }>
  ) => {
    setActiveGoals(
      activeGoals.map((g) => (g.id === id ? { ...g, ...updates } : g))
    );
  };

  const handleSave = () => {
    if (!canSave) return;

    const allWeekly = { ...weeklyGoals };
    const owner = getOwnerMonthOfWeek(activeWeekKeyForEditing);
    
    allWeekly[activeWeekKeyForEditing] = {
      weekKey: activeWeekKeyForEditing,
      ownerYear: owner.ownerYear,
      ownerMonth: owner.ownerMonth,
      goals: activeGoals.map((g) => ({
        id: g.id,
        monthlyGoalId: g.monthlyGoalId,
        text: g.text.trim(),
        order: g.order,
      })) as WeeklyGoalItem[],
      updatedAt: nowIso(),
    };
    saveWeeklyGoals(allWeekly);
    navigate('/');
  };

  // 페이지 진입 시 활성화된 주간 카드로 자동 스크롤
  useEffect(() => {
    const scrollToActiveWeek = () => {
      const main = document.getElementById('app-main');
      const element = document.getElementById(`week-card-${activeWeekIndex}`);
      if (main && element) {
        const mainRect = main.getBoundingClientRect();
        const elementRect = element.getBoundingClientRect();
        const delta = elementRect.top - mainRect.top;
        
        main.scrollTo({
          top: main.scrollTop + delta - 60, // 상단 헤더 높이 고려
          behavior: 'smooth',
        });
      }
    };

    // DOM 렌더링 후 스크롤
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        scrollToActiveWeek();
      });
    });
  }, [activeWeekIndex]);

  // 월간 목표 라벨 생성
  const getMonthlyGoalLabel = (goal: MonthlyGoalItem): string => {
    if (goal.linkType === 'FREE') {
      return '자유';
    }
    return goal.text;
  };

  return (
    <div className="bg-gray-50 min-h-full">
      <GoalProcessIndicator />
      <div className="px-4 py-6 pb-24">
        <div className="max-w-md mx-auto space-y-4">
          {/* Owned weeks 카드 */}
          <div className="space-y-4">
            {ownedWeeks.map((weekKey, index) => {
              const weekNum = index + 1; // Display as Week 1, Week 2, etc.
              const isActive = index === activeWeekIndex;
              const existingWeekData = weeklyGoals[weekKey];

              return (
                <div id={`week-card-${index}`} key={weekKey}>
                  <WeekCard
                    weekNum={weekNum}
                    isActive={isActive}
                    existingGoals={existingWeekData?.goals || []}
                    activeGoals={isActive ? activeGoals : undefined}
                    onActiveGoalsChange={isActive ? setActiveGoals : undefined}
                    onAddGoal={isActive ? addGoal : undefined}
                    onRemoveGoal={isActive ? removeGoal : undefined}
                    onUpdateGoal={isActive ? updateGoal : undefined}
                    monthlyGoalsList={monthlyGoalsList}
                    getMonthlyGoalLabel={getMonthlyGoalLabel}
                  />
                </div>
              );
            })}
          </div>

          {/* 에러 메시지 */}
          {errorMessage && !canSave && (
            <div className="text-sm text-red-600 text-center">
              {errorMessage}
            </div>
          )}

          {/* Back / Save 버튼 */}
          <div className="flex gap-3 pt-4">
            <button
              onClick={() => navigate('/goals/monthly')}
              className="flex-1 py-3 rounded-xl border-2 border-gray-300 bg-white text-gray-700 font-medium hover:bg-gray-50"
            >
              Back
            </button>
            <button
              onClick={handleSave}
              disabled={!canSave}
              className={`flex-1 py-3 rounded-xl font-medium ${
                canSave
                  ? 'gradient-button text-white shadow-md hover:shadow-lg'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }`}
            >
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function WeekCard(props: {
  weekNum: number;
  isActive: boolean;
  existingGoals: WeeklyGoalItem[];
  activeGoals?: Array<Omit<WeeklyGoalItem, 'order'> & { order: number }>;
  onActiveGoalsChange?: (
    goals: Array<Omit<WeeklyGoalItem, 'order'> & { order: number }>
  ) => void;
  onAddGoal?: () => void;
  onRemoveGoal?: (id: string) => void;
  onUpdateGoal?: (
    id: string,
    updates: Partial<Omit<WeeklyGoalItem, 'order'> & { order: number }>
  ) => void;
  monthlyGoalsList: MonthlyGoalItem[];
  getMonthlyGoalLabel: (goal: MonthlyGoalItem) => string;
}) {
  const {
    weekNum,
    isActive,
    existingGoals,
    activeGoals,
    onAddGoal,
    onRemoveGoal,
    onUpdateGoal,
    monthlyGoalsList,
    getMonthlyGoalLabel,
  } = props;

  const displayGoals = isActive ? activeGoals || [] : existingGoals;
  const canAdd = isActive && displayGoals.length < 3;

  return (
    <div
      className={`bg-white rounded-2xl shadow-sm border border-gray-100 p-4 ${
        isActive ? '' : 'opacity-60'
      }`}
    >
      <div className="text-lg font-bold text-gray-800 mb-3">Week {weekNum}</div>

      {isActive ? (
        <div className="space-y-3">
          {displayGoals.length === 0 ? (
            <div className="text-center py-4">
              <p className="text-sm text-gray-500 mb-3">
                이번 주 목표를 추가해볼까요?
              </p>
              {canAdd && (
                <button
                  onClick={onAddGoal}
                  className="w-full py-2 text-sm text-gray-400 hover:text-gray-600 border border-dashed border-gray-300 rounded-xl"
                >
                  + 목표 추가
                </button>
              )}
            </div>
          ) : (
            <>
              {displayGoals.map((goal, index) => (
                <div key={goal.id} className="flex gap-2 items-start">
                  <div className="flex-1 space-y-2">
                    <div className="text-sm font-bold text-gray-800">
                      Goal {index + 1}
                    </div>
                    <select
                      value={goal.monthlyGoalId || ''}
                      onChange={(e) =>
                        onUpdateGoal?.(goal.id, {
                          monthlyGoalId: e.target.value || '',
                        })
                      }
                      className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-didit-teal"
                    >
                      <option value="">월간 목표 카테고리</option>
                      {monthlyGoalsList.map((mg) => (
                        <option key={mg.id} value={mg.id}>
                          {getMonthlyGoalLabel(mg)}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={goal.text}
                      onChange={(e) =>
                        onUpdateGoal?.(goal.id, { text: e.target.value })
                      }
                      className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-didit-teal"
                      placeholder="목표를 입력하세요"
                    />
                  </div>
                  {onRemoveGoal && (
                    <button
                      onClick={() => onRemoveGoal(goal.id)}
                      className="text-gray-400 hover:text-red-600 mt-1"
                      aria-label="삭제"
                    >
                      <Trash2 size={18} />
                    </button>
                  )}
                </div>
              ))}

              {canAdd && (
                <button
                  onClick={onAddGoal}
                  className="w-full py-2 text-sm text-gray-400 hover:text-gray-600 border border-dashed border-gray-300 rounded-xl"
                >
                  + 목표 추가
                </button>
              )}
            </>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          {displayGoals.length > 0 ? (
            displayGoals
              .sort((a, b) => a.order - b.order)
              .map((goal, index) => {
                const monthlyGoal = monthlyGoalsList.find(
                  (mg) => mg.id === goal.monthlyGoalId
                );
                return (
                  <div key={goal.id} className="text-sm text-gray-700">
                    {index + 1}. {goal.text}
                    {monthlyGoal && (
                      <span className="text-xs text-gray-500 ml-2">
                        ({getMonthlyGoalLabel(monthlyGoal)})
                      </span>
                    )}
                  </div>
                );
              })
          ) : (
            <div className="text-sm text-gray-400">비어있음</div>
          )}
        </div>
      )}
    </div>
  );
}
