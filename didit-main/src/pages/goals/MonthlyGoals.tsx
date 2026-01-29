import { useMemo, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import GoalProcessIndicator from '../../components/GoalProcessIndicator';
import {
  loadGoalSettings,
  loadAnnualGoals,
  loadMonthlyGoals,
  saveMonthlyGoals,
} from '../../lib/goalStorage';
import {
  getYearFromYYYYMMDD,
  getMonthFromYYYYMMDD,
  formatYearMonth,
} from '../../lib/goalDateUtils';
import type {
  MonthlyLinkType,
  MonthlyGoalItem,
  AnnualDeadline,
} from '../../types/goals';

const MONTH_NAMES = [
  '1월',
  '2월',
  '3월',
  '4월',
  '5월',
  '6월',
  '7월',
  '8월',
  '9월',
  '10월',
  '11월',
  '12월',
];

const DEADLINE_LABELS: Record<AnnualDeadline, string> = {
  MONTH_END: '매달 말',
  MIN_N_PER_MONTH_OR_WEEK: '주 최소 2회',
  YEAR_END: '연말까지',
};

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

function formatAnnualGoal(deadline: AnnualDeadline, text: string): string {
  return `[${DEADLINE_LABELS[deadline]}] ${text}`;
}

export default function MonthlyGoalsPage() {
  const navigate = useNavigate();
  const settings = ensureSettings();
  const annualGoals = loadAnnualGoals();
  const monthlyGoals = loadMonthlyGoals();

  const year = getYearFromYYYYMMDD(settings.effectiveBaseDate);
  const activeMonth = getMonthFromYYYYMMDD(settings.effectiveBaseDate);

  // 연간 목표 2개 로드
  const annualYearKey = String(year);
  const annualData = annualGoals[annualYearKey];
  const annualGoal1 = annualData?.goals[0];
  const annualGoal2 = annualData?.goals[1];

  // 활성 월의 월간 목표 로드
  const activeYearMonth = formatYearMonth(year, activeMonth);
  const existingMonthly = monthlyGoals[activeYearMonth];
  // 저장된 데이터를 불러올 때 linkType이 빈 문자열이 아닌 경우만 포함
  const [activeGoals, setActiveGoals] = useState<
    Array<Omit<MonthlyGoalItem, 'linkType'> & { linkType: MonthlyLinkType | '' }>
  >(
    existingMonthly?.goals.map((g) => ({
      ...g,
      linkType: g.linkType || '',
    })) || []
  );

  // Next 활성화 조건 검증
  const canNext = useMemo(() => {
    if (activeGoals.length < 2 || activeGoals.length > 3) {
      return false;
    }

    // 각 목표 텍스트와 연결이 모두 채워져 있는지
    for (const goal of activeGoals) {
      if (!goal.text.trim() || !goal.linkType || goal.linkType === '') {
        return false;
      }
    }

    // ANNUAL_1과 ANNUAL_2가 각각 최소 1번씩 포함되어야 함
    const hasAnnual1 = activeGoals.some((g) => g.linkType === 'ANNUAL_1');
    const hasAnnual2 = activeGoals.some((g) => g.linkType === 'ANNUAL_2');

    return hasAnnual1 && hasAnnual2;
  }, [activeGoals]);

  // 에러 메시지
  const errorMessage = useMemo(() => {
    if (activeGoals.length < 2) {
      return '월간 목표는 최소 2개 이상 작성해야 해요.';
    }
    if (activeGoals.length > 3) {
      return '월간 목표는 최대 3개까지 작성할 수 있어요.';
    }

    const hasAnnual1 = activeGoals.some((g) => g.linkType === 'ANNUAL_1');
    const hasAnnual2 = activeGoals.some((g) => g.linkType === 'ANNUAL_2');

    if (!hasAnnual1 || !hasAnnual2) {
      return '월간 목표는 연간 목표와 각각 최소 한 번씩 연결되어야 해요.';
    }

    for (const goal of activeGoals) {
      if (!goal.text.trim()) {
        return '모든 목표의 텍스트를 입력해주세요.';
      }
      if (!goal.linkType) {
        return '모든 목표의 연간 목표 연결을 선택해주세요.';
      }
    }

    return null;
  }, [activeGoals]);

  const addGoal = () => {
    if (activeGoals.length >= 3) return;
    setActiveGoals([
      ...activeGoals,
      { id: uuid(), text: '', linkType: '' as MonthlyLinkType | '' },
    ]);
  };

  const removeGoal = (id: string) => {
    setActiveGoals(activeGoals.filter((g) => g.id !== id));
  };

  const updateGoal = (id: string, updates: Partial<MonthlyGoalItem>) => {
    setActiveGoals(
      activeGoals.map((g) => (g.id === id ? { ...g, ...updates } : g))
    );
  };

  const handleNext = () => {
    if (!canNext) return;

    const allMonthly = { ...monthlyGoals };
    allMonthly[activeYearMonth] = {
      year,
      month: activeMonth,
      goals: activeGoals.filter(
        (g): g is MonthlyGoalItem => g.linkType !== ''
      ) as MonthlyGoalItem[],
      updatedAt: nowIso(),
    };
    saveMonthlyGoals(allMonthly);
    navigate('/goals/weekly');
  };

  // 페이지 진입 시 활성화된 월 카드로 자동 스크롤
  useEffect(() => {
    const scrollToActiveMonth = () => {
      const main = document.getElementById('app-main');
      const element = document.getElementById(`month-card-${activeMonth}`);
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
        scrollToActiveMonth();
      });
    });
  }, [activeMonth]);

  return (
    <div className="bg-gray-50 min-h-full">
      <GoalProcessIndicator />
      <div className="px-4 py-6 pb-24">
        <div className="max-w-md mx-auto space-y-4">
          {/* 1~12월 카드 스크롤 */}
          <div className="space-y-4">
            {MONTH_NAMES.map((monthName, index) => {
              const monthNum = index + 1;
              const yearMonth = formatYearMonth(year, monthNum);
              const isActive = monthNum === activeMonth;
              const monthlyData = monthlyGoals[yearMonth];

              return (
                <div id={`month-card-${monthNum}`}>
                  <MonthCard
                    key={monthNum}
                    monthName={monthName}
                    monthNum={monthNum}
                    isActive={isActive}
                    existingGoals={monthlyData?.goals || []}
                    activeGoals={isActive ? activeGoals : undefined}
                    onActiveGoalsChange={isActive ? setActiveGoals : undefined}
                    onAddGoal={isActive ? addGoal : undefined}
                    onRemoveGoal={isActive ? removeGoal : undefined}
                    onUpdateGoal={isActive ? updateGoal : undefined}
                    annualGoal1={annualGoal1}
                    annualGoal2={annualGoal2}
                  />
                </div>
              );
            })}
          </div>

          {/* 에러 메시지 */}
          {errorMessage && !canNext && (
            <div className="text-sm text-red-600 text-center">{errorMessage}</div>
          )}

          {/* Back / Next 버튼 */}
          <div className="flex gap-3 pt-4">
            <button
              onClick={() => navigate('/goals/yearly')}
              className="flex-1 py-3 rounded-xl border-2 border-gray-300 bg-white text-gray-700 font-medium hover:bg-gray-50"
            >
              Back
            </button>
            <button
              onClick={handleNext}
              disabled={!canNext}
              className={`flex-1 py-3 rounded-xl font-medium ${
                canNext
                  ? 'gradient-button text-white shadow-md hover:shadow-lg'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }`}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function MonthCard(props: {
  monthName: string;
  monthNum: number;
  isActive: boolean;
  existingGoals: MonthlyGoalItem[];
  activeGoals?: Array<
    Omit<MonthlyGoalItem, 'linkType'> & { linkType: MonthlyLinkType | '' }
  >;
  onActiveGoalsChange?: (
    goals: Array<
      Omit<MonthlyGoalItem, 'linkType'> & { linkType: MonthlyLinkType | '' }
    >
  ) => void;
  onAddGoal?: () => void;
  onRemoveGoal?: (id: string) => void;
  onUpdateGoal?: (
    id: string,
    updates: Partial<
      Omit<MonthlyGoalItem, 'linkType'> & { linkType: MonthlyLinkType | '' }
    >
  ) => void;
  annualGoal1?: { deadline: AnnualDeadline; text: string };
  annualGoal2?: { deadline: AnnualDeadline; text: string };
}) {
  const {
    monthName,
    isActive,
    existingGoals,
    activeGoals,
    onAddGoal,
    onRemoveGoal,
    onUpdateGoal,
    annualGoal1,
    annualGoal2,
  } = props;

  const displayGoals = isActive ? activeGoals || [] : existingGoals;
  const canAdd = isActive && displayGoals.length < 3;

  return (
    <div
      className={`bg-white rounded-2xl shadow-sm border border-gray-100 p-4 ${
        isActive ? '' : 'opacity-60'
      }`}
    >
      <div className="text-lg font-bold text-gray-800 mb-3">{monthName}</div>

      {isActive ? (
        <div className="space-y-3">
          {displayGoals.map((goal, index) => (
            <div key={goal.id} className="flex gap-2 items-start">
              <div className="flex-1 space-y-2">
                <div className="text-sm font-bold text-gray-800">
                  Goal {index + 1}
                </div>
                <select
                  value={goal.linkType || ''}
                  onChange={(e) =>
                    onUpdateGoal?.(goal.id, {
                      linkType: (e.target.value || '') as MonthlyLinkType | '',
                    })
                  }
                  className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-didit-teal"
                >
                  <option value="">목표 카테고리</option>
                  {annualGoal1 && (
                    <option value="ANNUAL_1">
                      {formatAnnualGoal(annualGoal1.deadline, annualGoal1.text)}
                    </option>
                  )}
                  {annualGoal2 && (
                    <option value="ANNUAL_2">
                      {formatAnnualGoal(annualGoal2.deadline, annualGoal2.text)}
                    </option>
                  )}
                  <option value="FREE">자유</option>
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
        </div>
      ) : (
        <div className="space-y-2">
          {displayGoals.length > 0 ? (
            displayGoals.map((goal, index) => (
              <div key={goal.id} className="text-sm text-gray-700">
                {index + 1}. {goal.text}
                {goal.linkType === 'ANNUAL_1' && annualGoal1 && (
                  <span className="text-xs text-gray-500 ml-2">
                    (연간 목표 1)
                  </span>
                )}
                {goal.linkType === 'ANNUAL_2' && annualGoal2 && (
                  <span className="text-xs text-gray-500 ml-2">
                    (연간 목표 2)
                  </span>
                )}
                {goal.linkType === 'FREE' && (
                  <span className="text-xs text-gray-500 ml-2">(자유)</span>
                )}
              </div>
            ))
          ) : (
            <div className="text-sm text-gray-400">목표가 없습니다</div>
          )}
        </div>
      )}
    </div>
  );
}
