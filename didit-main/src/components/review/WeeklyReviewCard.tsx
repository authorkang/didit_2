import { useState, useMemo, useEffect } from 'react';
import { ThumbsUp } from 'lucide-react';
import { updateCompletedWeekKey } from '../../lib/weeklyPromptStorage';
import SettlementCompleteModal from './SettlementCompleteModal';
import { formatDate, formatMonthDay, getDayName, parseDate, getSystemDate, getSystemDateString, addDays } from '../../lib/dateUtils';
import { getWeekDates, isWeekActive, getWeekDatesFromWeekKey, getScheduleFillRate, getDailyAvgRate, getDailyCompletionPercent, getCompletionColor } from '../../lib/reviewUtils';
import { formatWeeklyKey, getWeekKey, getOwnerMonthOfWeek, isWeekReviewable, getWeekLabelForMonthlyCalendar, mondayOfWeek } from '../../lib/goalDateUtils';
import { loadWeeklyGoals } from '../../lib/goalStorage';
import { getWeeklyReview, saveWeeklyReview } from '../../lib/reviewStorage';
import { useDailyStore } from '../../hooks/useDailyStore';
import CompletionBar from '../CompletionBar';
import type { WeeklyReview, WeeklyGoalReviewItem, WeeklyReviewQAnswer } from '../../types';
import type { WeeklyGoalItem } from '../../types/goals';

const DIDIT_BLUE = '#0cc0df';

interface WeeklyReviewCardProps {
  // New interface: weekKey-based
  weekKey?: string; // YYYY-MM-DD (Monday date)
  // Legacy interface: year/month/weekIndex (for backward compatibility)
  year?: number;
  month?: number;
  weekIndex?: number; // 1..5
  monthCardId?: string; // 월 카드 ID (스크롤용)
  initialExpanded?: boolean; // 외부에서 제어하는 펼침 상태
  onExpandedChange?: (expanded: boolean) => void; // 펼침 상태 변경 콜백
  alwaysExpanded?: boolean; // 항상 펼쳐진 상태 유지 (접기 버튼 숨김)
  hideHeader?: boolean; // 헤더(Week X) 숨김
}

export default function WeeklyReviewCard({
  weekKey: weekKeyProp,
  year,
  month,
  weekIndex,
  monthCardId,
  initialExpanded = false,
  onExpandedChange,
  alwaysExpanded = false,
  hideHeader = false,
}: WeeklyReviewCardProps) {
  const store = useDailyStore();
  const weeklyGoals = loadWeeklyGoals();
  
  // Determine weekKey: use prop if provided, otherwise compute from legacy params
  // Calculate weekKey directly (not in useMemo) so it's available in useState initializer
  const computeWeekKey = () => {
    if (weekKeyProp) {
      return weekKeyProp;
    }
    if (year !== undefined && month !== undefined && weekIndex !== undefined) {
      // Legacy: compute from year/month/weekIndex
      return formatWeeklyKey(year, month, weekIndex);
    }
    // Fallback: use current week
    return getWeekKey(getSystemDate());
  };
  
  const weekKey = useMemo(() => computeWeekKey(), [weekKeyProp, year, month, weekIndex]);
  
  // Get owner month
  const owner = useMemo(() => {
    return getOwnerMonthOfWeek(weekKey);
  }, [weekKey]);
  
  // Get week dates
  const weekDates = useMemo(() => {
    if (weekKeyProp || weekKey.match(/^\d{4}-\d{2}-\d{2}$/)) {
      // New format: weekKey is YYYY-MM-DD
      return getWeekDatesFromWeekKey(weekKey);
    } else {
      // Legacy format
      return getWeekDates(year!, month!, weekIndex!);
    }
  }, [weekKey, year, month, weekIndex, weekKeyProp]);
  
  const weeklyData = weeklyGoals[weekKey];
  const weeklyGoalsList = weeklyData?.goals || [];
  
  const weekActive = useMemo(() => {
    if (weekKeyProp || weekKey.match(/^\d{4}-\d{2}-\d{2}$/)) {
      // New format
      return isWeekReviewable(weekKey);
    } else {
      // Legacy format
      return isWeekActive(year!, month!, weekIndex!);
    }
  }, [weekKey, year, month, weekIndex, weekKeyProp]);

  // Load or initialize review
  const initialWeekKey = computeWeekKey();
  const existingReview = getWeeklyReview(initialWeekKey);
  const [review, setReview] = useState<WeeklyReview>(() => {
    // Get weekly goals for this weekKey in the initializer
    const initialWeeklyData = weeklyGoals[initialWeekKey];
    const initialWeeklyGoalsList = initialWeeklyData?.goals || [];
    
    if (existingReview) {
      // Sync weeklyGoalReviews with current weeklyGoalsList
      const existingGoalIds = new Set(existingReview.weeklyGoalReviews.map(r => r.weeklyGoalId));
      const currentGoalIds = new Set(initialWeeklyGoalsList.map(g => g.id));
      
      // Add missing goals
      const newGoalReviews = initialWeeklyGoalsList
        .filter(g => !existingGoalIds.has(g.id))
        .map(goal => ({
          weeklyGoalId: goal.id,
          checked: false,
          selfRate: 0,
        }));
      
      // Remove goals that no longer exist
      const filteredGoalReviews = existingReview.weeklyGoalReviews.filter(
        r => currentGoalIds.has(r.weeklyGoalId)
      );
      
      return {
        ...existingReview,
        weeklyGoalReviews: [...filteredGoalReviews, ...newGoalReviews],
      };
    }
    
    // Calculate initial values (count all 7 days for weekly settlement)
    const initialOwner = getOwnerMonthOfWeek(initialWeekKey);
    const initialWeekDates = initialWeekKey.match(/^\d{4}-\d{2}-\d{2}$/) 
      ? getWeekDatesFromWeekKey(initialWeekKey)
      : (year !== undefined && month !== undefined && weekIndex !== undefined
          ? getWeekDates(year, month, weekIndex)
          : getWeekDatesFromWeekKey(getWeekKey(getSystemDate())));
    const { fillDays, fillRate } = getScheduleFillRate(initialWeekDates, store.dailyPlans);
    const dailyAvg = getDailyAvgRate(initialWeekDates, store.dailyPlans, initialOwner.ownerMonth);
    
    return {
      key: initialWeekKey,
      weekKey: initialWeekKey,
      ownerYear: initialOwner.ownerYear,
      ownerMonth: initialOwner.ownerMonth,
      scheduleFillDays: fillDays,
      scheduleFillRate: fillRate,
      dailyAvgRate: dailyAvg,
      weeklyGoalReviews: initialWeeklyGoalsList.map((goal) => ({
        weeklyGoalId: goal.id,
        checked: false,
        selfRate: 0,
      })),
      totalRate: 0,
      bonusPoint: 0,
      isSaved: false,
      updatedAt: new Date().toISOString(),
    };
  });

  // Sync weeklyGoalReviews when weeklyGoalsList changes
  useEffect(() => {
    const existingGoalIds = new Set(review.weeklyGoalReviews.map(r => r.weeklyGoalId));
    const currentGoalIds = new Set(weeklyGoalsList.map(g => g.id));
    
    // Check if we need to update
    const needsUpdate = 
      weeklyGoalsList.length !== review.weeklyGoalReviews.length ||
      weeklyGoalsList.some(g => !existingGoalIds.has(g.id)) ||
      review.weeklyGoalReviews.some(r => !currentGoalIds.has(r.weeklyGoalId));
    
    if (needsUpdate && !review.isSaved) {
      const newGoalReviews = weeklyGoalsList
        .filter(g => !existingGoalIds.has(g.id))
        .map(goal => ({
          weeklyGoalId: goal.id,
          checked: false,
          selfRate: 0,
        }));
      
      const filteredGoalReviews = review.weeklyGoalReviews.filter(
        r => currentGoalIds.has(r.weeklyGoalId)
      );
      
      setReview(prev => ({
        ...prev,
        weeklyGoalReviews: [...filteredGoalReviews, ...newGoalReviews],
      }));
    }
  }, [weeklyGoalsList, review.weeklyGoalReviews, review.isSaved]);

  const [isCardExpanded, setIsCardExpanded] = useState(alwaysExpanded || initialExpanded); // 카드 펼침/접힘 상태
  
  // initialExpanded 변경 시 동기화 (alwaysExpanded가 아닐 때만)
  useEffect(() => {
    if (!alwaysExpanded) {
      setIsCardExpanded(initialExpanded);
    }
  }, [initialExpanded, alwaysExpanded]);

  // alwaysExpanded가 true면 항상 펼친 상태 유지
  useEffect(() => {
    if (alwaysExpanded) {
      setIsCardExpanded(true);
    }
  }, [alwaysExpanded]);
  const [isEditing, setIsEditing] = useState(!review.isSaved);
  const [showCompleteModal, setShowCompleteModal] = useState(false);

  // 카드 헤더 ID
  const cardHeaderId = `week-${weekKey}`;

  // Calculate week label (Week 1, Week 2, etc.)
  const weekLabel = useMemo(() => {
    return getWeekLabelForMonthlyCalendar(owner.ownerYear, owner.ownerMonth, weekKey);
  }, [owner.ownerYear, owner.ownerMonth, weekKey]);

  // 카드 펼침 시 헤더로 스크롤
  const handleCardExpand = () => {
    const newExpanded = !isCardExpanded;
    setIsCardExpanded(newExpanded);
    onExpandedChange?.(newExpanded);
    
    if (newExpanded) {
      // DOM 업데이트 후 스크롤
      setTimeout(() => {
        const main = document.getElementById('app-main');
        const header = document.getElementById(cardHeaderId);
        if (main && header) {
          const mainRect = main.getBoundingClientRect();
          const headerRect = header.getBoundingClientRect();
          const delta = headerRect.top - mainRect.top;
          
          const stickyHeaderHeight = 60; // 상단 고정 헤더 높이
          main.scrollTo({
            top: main.scrollTop + delta - stickyHeaderHeight,
            behavior: 'smooth',
          });
        }
      }, 100);
    }
  };

  // Calculate current values from dailyPlans (count all 7 days for weekly settlement)
  const { fillDays, fillRate, totalDaysInMonth } = useMemo(
    () => getScheduleFillRate(weekDates, store.dailyPlans),
    [weekDates, store.dailyPlans]
  );
  const dailyAvg = useMemo(
    () => getDailyAvgRate(weekDates, store.dailyPlans, owner.ownerMonth),
    [weekDates, store.dailyPlans, owner.ownerMonth]
  );

  // Update review when values change
  const currentReview = useMemo(() => ({
    ...review,
    scheduleFillDays: fillDays,
    scheduleFillRate: fillRate,
    dailyAvgRate: dailyAvg,
  }), [review, fillDays, fillRate, dailyAvg]);

  const hasWeeklyGoals = weeklyGoalsList.length > 0;

  const canExpand = useMemo(() => {
    if (!hasWeeklyGoals) return false;
    return currentReview.weeklyGoalReviews.every((r) => r.selfRate > 0);
  }, [hasWeeklyGoals, currentReview.weeklyGoalReviews]);

  const canSave = useMemo(() => {
    if (!weekActive) return false;
    if (!hasWeeklyGoals) return false;
    if (!canExpand) return false;
    if (!currentReview.q1_timeLack || !currentReview.q2_goalTooMuch || 
        !currentReview.q3_motivationUnclear || !currentReview.q4_notSpecific) {
      return false;
    }
    return true;
  }, [weekActive, hasWeeklyGoals, canExpand, currentReview]);

  // Calculate total rate and bonus
  const calculateTotalRate = () => {
    const weeklyGoalAvg = currentReview.weeklyGoalReviews.length > 0
      ? Math.round(
          currentReview.weeklyGoalReviews.reduce((sum, r) => sum + r.selfRate, 0) /
          currentReview.weeklyGoalReviews.length
        )
      : 0;
    
    let bonusPoint = 0;
    if (currentReview.dailyAvgRate > 70) {
      bonusPoint = 20;
    } else if (currentReview.dailyAvgRate > 50) {
      bonusPoint = 10;
    }
    
    return { weeklyGoalAvg, bonusPoint, totalRate: weeklyGoalAvg + bonusPoint };
  };

  const { totalRate, bonusPoint } = useMemo(() => calculateTotalRate(), [currentReview]);

  const handleGoalReviewChange = (goalId: string, updates: Partial<WeeklyGoalReviewItem>) => {
    if (!isEditing || !weekActive) return;
    
    setReview((prev) => ({
      ...prev,
      weeklyGoalReviews: prev.weeklyGoalReviews.map((r) =>
        r.weeklyGoalId === goalId ? { ...r, ...updates } : r
      ),
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleQuestionChange = (question: keyof WeeklyReview, answer: WeeklyReviewQAnswer) => {
    if (!isEditing || !weekActive) return;
    
    setReview((prev) => ({
      ...prev,
      [question]: answer,
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleSelfFeedbackChange = (text: string) => {
    if (!isEditing || !weekActive) return;
    
    setReview((prev) => ({
      ...prev,
      selfFeedback: text,
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleSettle = () => {
    if (!canSave) return;
    
    const finalReview: WeeklyReview = {
      ...currentReview,
      totalRate,
      bonusPoint,
      isSaved: true,
      savedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    saveWeeklyReview(finalReview);
    setReview(finalReview);
    setIsEditing(false);
    setShowCompleteModal(true);
    
    // Mark this week as completed in the prompt state
    // Only save when user actually completes the settlement for the previous week (last week)
    // This works regardless of how the user navigated to this page (via popup or directly)
    if (weekKey) {
      // Check if this weekKey is the previous week (last week that ended)
      const systemDate = getSystemDateString();
      const systemDateObj = parseDate(systemDate);
      const currentMonday = mondayOfWeek(systemDateObj);
      const previousMonday = addDays(currentMonday, -7);
      const previousWeekKey = formatDate(previousMonday);
      
      // Only save completedWeekKey if this is the previous week
      // This ensures that completing last week's settlement prevents the popup from showing
      if (weekKey === previousWeekKey) {
        updateCompletedWeekKey(weekKey);
      }
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleSatisfactionChange = (rating: number) => {
    if (!isEditing || !weekActive || !hasWeeklyGoals) return;
    
    // 같은 버튼을 다시 누르면 선택 해제 (0으로)
    const newRating = currentReview.satisfaction === rating ? 0 : rating;
    
    setReview((prev) => ({
      ...prev,
      satisfaction: newRating,
      updatedAt: new Date().toISOString(),
    }));
  };

  const getQuestionColor = (answer: WeeklyReviewQAnswer): string => {
    switch (answer) {
      case '매우': return 'text-red-600';
      case '조금': return 'text-orange-600';
      case '별로': return 'text-yellow-600';
      case '전혀': return 'text-green-600';
      default: return 'text-gray-600';
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
      {/* Header with Review Button */}
      {!hideHeader && (
        <div id={cardHeaderId} className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-800">
            {weekLabel || (weekIndex !== undefined ? `Week ${weekIndex}` : `Week ${weekKey}`)}
          </h3>
          {/* alwaysExpanded일 때는 버튼 숨김 */}
          {!alwaysExpanded && (
            <div className="gradient-border-rounded">
              <button
                onClick={handleCardExpand}
                className="px-4 py-2 font-medium text-sm text-gray-700 hover:bg-gray-50 min-w-[80px]"
              >
                {isCardExpanded ? '접기' : '리뷰하기'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Card Content - 접힘/펼침 */}
      {isCardExpanded && (
        <div className="space-y-4">
          {/* 7 Daily Cells - 가로 배치 */}
      <div className="grid grid-cols-7 gap-2">
        {weekDates.map((date, idx) => {
          const dateStr = formatDate(date);
          const plan = store.getPlan(dateStr);
          const items = plan?.items || [];
          const hasItems = items.length > 0;
          const percent = hasItems ? getDailyCompletionPercent(items) : 0;
          const colorClass = hasItems ? getCompletionColor(percent) : 'text-gray-400';
          
          // 해당 월에 속하는지 확인
          const isInCurrentMonth = date.getFullYear() === owner.ownerYear && date.getMonth() + 1 === owner.ownerMonth;
          // 해당 월에 속하지 않으면 모든 텍스트를 회색으로
          const mutedTextColor = 'text-gray-400';

          return (
            <div
              key={dateStr}
              className="bg-white border border-gray-200 rounded-lg p-1.5 text-center flex flex-col min-h-[70px]"
            >
              <div className={`text-xs font-medium mb-0.5 ${isInCurrentMonth ? 'text-gray-700' : mutedTextColor}`}>
                {formatMonthDay(date)}
              </div>
              <div className={`text-[10px] mb-1 ${isInCurrentMonth ? mutedTextColor : mutedTextColor}`}>{getDayName(idx)}</div>
              {hasItems ? (
                <div className={`text-sm font-bold leading-tight flex-1 flex items-center justify-center ${isInCurrentMonth ? colorClass : mutedTextColor}`}>{percent}%</div>
              ) : (
                <div className={`text-[10px] flex-1 flex flex-col items-center justify-center ${mutedTextColor}`}>
                  <span>비어</span>
                  <span>있음</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* 주간 일정 작성률 */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">주간 일정 작성률</span>
        </div>
        <p className="text-sm text-gray-600 mb-2">
          7일 중 총 {fillDays}일 일정을 작성했어요! ({fillRate}%)
        </p>
        <CompletionBar
          percent={fillRate}
          filledCells={Math.min(20, Math.max(0, Math.round(fillRate / 5)))}
          color="blue"
        />
      </div>

      {/* 주간 목표 리뷰 */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">주간 목표 리뷰</span>
        </div>
        {hasWeeklyGoals ? (
          <div className="space-y-2">
            {weeklyGoalsList.map((goal) => {
              const goalReview = currentReview.weeklyGoalReviews.find(
                (r) => r.weeklyGoalId === goal.id
              );
              if (!goalReview) return null;

              return (
                <div key={goal.id} className="p-2 border border-gray-200 rounded-lg">
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={goalReview.checked}
                      onChange={(e) =>
                        handleGoalReviewChange(goal.id, { checked: e.target.checked })
                      }
                      disabled={!isEditing || !weekActive || !hasWeeklyGoals}
                      className="w-5 h-5 rounded border-gray-300 bg-white accent-[#0cc0df]"
                    />
                    <span className="flex-1 text-sm text-gray-700">{goal.text}</span>
                    <select
                      value={goalReview.selfRate || ''}
                      onChange={(e) =>
                        handleGoalReviewChange(goal.id, { selfRate: Number(e.target.value) })
                      }
                      disabled={!isEditing || !weekActive || !hasWeeklyGoals}
                      className="px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-[#0cc0df] disabled:bg-gray-100"
                    >
                      <option value="">달성률</option>
                      {[0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map((val) => (
                        <option key={val} value={val}>
                          {val}%
                        </option>
                      ))}
                    </select>
                  </div>
                  {/* 텍스트박스: 달성률이 선택되면 표시 */}
                  {goalReview.selfRate > 0 && (
                    <div className="mt-2">
                      <textarea
                        value={goalReview.difficultyNote || ''}
                        onChange={(e) =>
                          handleGoalReviewChange(goal.id, { difficultyNote: e.target.value })
                        }
                        placeholder="어떤 것이 힘들었나요?"
                        disabled={!isEditing || !weekActive || !hasWeeklyGoals}
                        rows={2}
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-[#0cc0df] disabled:bg-gray-100 placeholder:text-gray-400 resize-none"
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-gray-500 text-center py-2">
            작성된 주간 목표가 없어 결산할 수 없어요.
          </p>
        )}
      </div>

      {/* 만족도 */}
      <div>
        <h4 className="text-sm font-bold text-gray-700 mb-3">만족도</h4>
        <div className="flex gap-2 justify-center">
          {[1, 2, 3, 4, 5].map((rating) => {
            const isSelected = currentReview.satisfaction === rating;
            return (
              <button
                key={rating}
                onClick={() => handleSatisfactionChange(rating)}
                disabled={!isEditing || !weekActive || !hasWeeklyGoals}
                className={`transition-all ${
                  isSelected
                    ? 'scale-110 drop-shadow-lg' // 3D 효과
                    : 'opacity-40 hover:opacity-60' // 연한 2D
                } disabled:opacity-30 disabled:cursor-not-allowed`}
                style={{
                  color: isSelected ? DIDIT_BLUE : '#9ca3af',
                }}
              >
                <ThumbsUp
                  size={32}
                  strokeWidth={isSelected ? 2.5 : 2}
                  fill={isSelected ? DIDIT_BLUE : 'none'}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* 목표설정 피드백 (4 questions) */}
      <div className="space-y-4">
        <h4 className="text-sm font-bold text-gray-700">목표설정 피드백</h4>
        <div className="space-y-3">
          {[
            { key: 'q1_timeLack' as const, text: '목표에 비해 시간이 얼마나 부족했나요?' },
            { key: 'q2_goalTooMuch' as const, text: '목표가 과했다고 생각되나요?' },
            { key: 'q3_motivationUnclear' as const, text: '동기가 불분명한 목표가 있었나요?' },
            { key: 'q4_notSpecific' as const, text: '목표가 구체적이지 않았다 생각되나요?' },
          ].map(({ key, text }) => (
            <div key={key}>
              <p className="text-sm text-gray-700 mb-2">{text}</p>
              <div className="flex gap-2">
                {(['매우', '조금', '별로', '전혀'] as WeeklyReviewQAnswer[]).map((answer) => (
                  <button
                    key={answer}
                    onClick={() => handleQuestionChange(key, answer)}
                    disabled={!isEditing || !weekActive || !hasWeeklyGoals}
                    className={`px-3 py-1 text-sm rounded border ${
                      currentReview[key] === answer
                        ? `${getQuestionColor(answer)} border-current font-bold`
                        : 'border-gray-300 text-gray-600'
                    } disabled:opacity-50`}
                  >
                    {answer}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 셀프 피드백 */}
      <div>
        <h4 className="text-sm font-bold text-gray-700 mb-2">셀프 피드백</h4>
        <textarea
          value={currentReview.selfFeedback || ''}
          onChange={(e) => handleSelfFeedbackChange(e.target.value)}
          disabled={!isEditing || !weekActive || !hasWeeklyGoals}
          placeholder="다음 목표 설정 때 어떤 것을 기억하면 좋을까요?
ex) 독서하기를 버스에서 책 펼치기로 바꿔야겠다
운동하기 말고 운동 유튜브 틀기로 바꿔야겠다"
          className="w-full p-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0cc0df] disabled:bg-gray-100"
          rows={4}
        />
      </div>

      {/* 안내 문구 */}
      {!weekActive && hasWeeklyGoals && (
        <p className="text-sm text-gray-500 text-center mb-2">
          한 주가 끝나야 결산할 수 있어요!
        </p>
      )}

      {/* 결산하기/수정하기 버튼 */}
      <button
        onClick={isEditing ? handleSettle : handleEdit}
        disabled={isEditing && (!weekActive || !hasWeeklyGoals || !canSave)}
        className={`w-full py-3 rounded-lg font-medium ${
          isEditing && weekActive && hasWeeklyGoals && canSave
            ? 'bg-[#0cc0df] text-white hover:bg-[#0aa8c4]'
            : 'bg-gray-200 text-gray-400 cursor-not-allowed'
        }`}
      >
        {isEditing ? '결산하기' : '수정하기'}
      </button>
        </div>
      )}

      {/* 결산 완료 모달 */}
      <SettlementCompleteModal
        isOpen={showCompleteModal}
        onClose={() => setShowCompleteModal(false)}
      />
    </div>
  );
}

