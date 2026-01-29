import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ThumbsUp } from 'lucide-react';
import { updateCompletedMonthKey } from '../../lib/monthlyPromptStorage';
import SettlementCompleteModal from '../../components/review/SettlementCompleteModal';
import { loadGoalSettings, loadMonthlyGoals, loadWeeklyGoals } from '../../lib/goalStorage';
import { getYearFromYYYYMMDD, getMonthFromYYYYMMDD, formatYearMonth, getOwnedWeeksForMonth, getWeekDatesFromWeekKey } from '../../lib/goalDateUtils';
import { getSystemDateString, parseDate } from '../../lib/dateUtils';
import { getWeeklyReview, getMonthlyReview, saveMonthlyReview, loadWeeklyReviews } from '../../lib/reviewStorage';
import { getScheduleFillRate, getDailyAvgRate } from '../../lib/reviewUtils';
import { useDailyStore } from '../../hooks/useDailyStore';
import CompletionBar from '../../components/CompletionBar';
import type { MonthlyReview, MonthlyGoalReviewItem, MonthlyReviewQAnswer } from '../../types';
import type { MonthlyGoalItem } from '../../types/goals';

const DIDIT_BLUE = '#0cc0df';

const MONTH_NAMES = ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'];

/**
 * Check if a month has ended (systemDate >= first day of next month)
 */
function isMonthEnded(year: number, month: number): boolean {
  const systemDate = getSystemDateString();
  // First day of next month
  let nextYear = year;
  let nextMonth = month + 1;
  if (nextMonth > 12) {
    nextMonth = 1;
    nextYear = year + 1;
  }
  const nextMonthFirstDay = `${nextYear}-${String(nextMonth).padStart(2, '0')}-01`;
  return systemDate >= nextMonthFirstDay;
}

/**
 * Get weekly goal achievement average for a specific weekKey
 * Returns the average of user-selected dropdown rates (not including bonus)
 */
function getWeeklyGoalAverage(weekKey: string): number {
  const savedReview = getWeeklyReview(weekKey);
  
  // Only calculate if weekly review exists with goal reviews
  if (savedReview && savedReview.weeklyGoalReviews) {
    const rates = savedReview.weeklyGoalReviews
      .map(r => r.selfRate)
      .filter(r => r > 0);
    
    if (rates.length > 0) {
      return Math.round(rates.reduce((a, b) => a + b, 0) / rates.length);
    }
  }
  
  // If no rates selected, return 0
  return 0;
}

export default function MonthlySettlement() {
  const location = useLocation();
  const store = useDailyStore();
  const settings = loadGoalSettings();
  const baseYear = settings ? getYearFromYYYYMMDD(settings.effectiveBaseDate) : new Date().getFullYear();
  const systemDate = getSystemDateString();
  
  // Calculate anchor month from systemDate or location.state
  const anchorMonthFromState = useMemo(() => {
    const state = location.state as { monthKey?: string } | null;
    if (state?.monthKey) {
      // monthKey is "YYYY-MM", extract year and month
      const [year, month] = state.monthKey.split('-').map(Number);
      return { year, month };
    }
    return null;
  }, [location.state]);
  
  const anchorYear = anchorMonthFromState?.year ?? baseYear;
  const anchorMonth = anchorMonthFromState?.month ?? getMonthFromYYYYMMDD(systemDate);
  
  // Current month state
  const [currentYear, setCurrentYear] = useState(anchorYear);
  const [currentMonth, setCurrentMonth] = useState(anchorMonth);
  
  // Update current month when anchor changes (e.g., from navigation state)
  useEffect(() => {
    if (anchorMonthFromState) {
      setCurrentYear(anchorMonthFromState.year);
      setCurrentMonth(anchorMonthFromState.month);
    }
  }, [anchorMonthFromState]);
  
  // Swipe handling
  const touchStartXRef = useRef<number | null>(null);
  const touchEndXRef = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Load data
  const monthlyGoals = loadMonthlyGoals();
  const weeklyGoals = loadWeeklyGoals();
  const weeklyReviews = loadWeeklyReviews();
  const monthKey = formatYearMonth(currentYear, currentMonth);
  const monthlyGoalsData = monthlyGoals[monthKey];
  const monthlyGoalsList: MonthlyGoalItem[] = monthlyGoalsData?.goals || [];
  
  // Check boundary conditions
  const showPastYearPlaceholder = currentYear < anchorYear;
  const showFuturePlaceholder = currentYear > anchorYear || 
    (currentYear === anchorYear && currentMonth > anchorMonth);
  
  // Check if month ended
  const monthEnded = isMonthEnded(currentYear, currentMonth);
  const hasMonthlyGoals = monthlyGoalsList.length > 0;
  
  // Load or initialize review
  const existingReview = getMonthlyReview(monthKey);
  const [review, setReview] = useState<MonthlyReview>(() => {
    if (existingReview) {
      return existingReview;
    }
    return {
      key: monthKey,
      year: currentYear,
      month: currentMonth,
      monthlyGoalReviews: monthlyGoalsList.map(goal => ({
        monthlyGoalId: goal.id,
        checked: false,
        selfRate: 0,
      })),
      monthlyGoalAvg: 0,
      monthlyWeeklyAvgRate: 0,
      monthlyScheduleFillRate: 0,
      bonusPoint: 0,
      totalRate: 0,
      isSaved: false,
      updatedAt: new Date().toISOString(),
    };
  });
  
  // Reset review when month changes
  useEffect(() => {
    const newMonthKey = formatYearMonth(currentYear, currentMonth);
    const newExistingReview = getMonthlyReview(newMonthKey);
    const newMonthlyGoalsData = monthlyGoals[newMonthKey];
    const newMonthlyGoalsList: MonthlyGoalItem[] = newMonthlyGoalsData?.goals || [];
    
    if (newExistingReview) {
      setReview(newExistingReview);
    } else {
      setReview({
        key: newMonthKey,
        year: currentYear,
        month: currentMonth,
        monthlyGoalReviews: newMonthlyGoalsList.map(goal => ({
          monthlyGoalId: goal.id,
          checked: false,
          selfRate: 0,
        })),
      monthlyGoalAvg: 0,
      monthlyWeeklyAvgRate: 0,
      monthlyScheduleFillRate: 0,
      bonusPoint: 0,
      totalRate: 0,
        isSaved: false,
        updatedAt: new Date().toISOString(),
      });
    }
    setIsEditing(!newExistingReview?.isSaved);
  }, [currentYear, currentMonth, monthlyGoals]);
  
  const [isEditing, setIsEditing] = useState(!review.isSaved);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  
  // Get owned weeks for current month
  const ownedWeeks = useMemo(() => {
    return getOwnedWeeksForMonth(currentYear, currentMonth);
  }, [currentYear, currentMonth]);

  // Calculate weekly goal averages for the bar chart
  // Shows the average of user-selected dropdown rates for each owned week
  const weeklyGoalAverages = useMemo(() => {
    return ownedWeeks.map(weekKey => 
      getWeeklyGoalAverage(weekKey)
    );
  }, [ownedWeeks]);
  
  // Calculate monthly schedule fill rate
  // Sum of all fill days from owned weeks / (7 days * number of owned weeks) * 100
  const monthlyScheduleFillRate = useMemo(() => {
    if (ownedWeeks.length === 0) return 0;
    
    let totalFillDays = 0;
    const totalDays = 7 * ownedWeeks.length; // 7 days per week
    
    for (const weekKey of ownedWeeks) {
      const weekDates = getWeekDatesFromWeekKey(weekKey);
      // Count all 7 days for weekly settlement
      const { fillDays } = getScheduleFillRate(weekDates, store.dailyPlans);
      totalFillDays += fillDays;
    }
    
    return Math.round((totalFillDays / totalDays) * 100);
  }, [ownedWeeks, store.dailyPlans]);
  
  // Calculate weekly average achievement rate
  const monthlyWeeklyAvgRate = useMemo(() => {
    let totalRate = 0;
    let validWeeks = 0;
    
    for (const weekKey of ownedWeeks) {
      const savedReview = weeklyReviews[weekKey];
      
      if (savedReview && savedReview.weeklyGoalReviews) {
        const rates = savedReview.weeklyGoalReviews.map(r => r.selfRate).filter(r => r > 0);
        if (rates.length > 0) {
          const weekAvg = Math.round(rates.reduce((a, b) => a + b, 0) / rates.length);
          totalRate += weekAvg;
          validWeeks++;
        }
      }
    }
    
    return validWeeks > 0 ? Math.round(totalRate / validWeeks) : 0;
  }, [ownedWeeks, weeklyReviews]);
  
  // Navigation functions
  const goToPrevMonth = useCallback(() => {
    if (currentMonth === 1) {
      setCurrentYear(prev => prev - 1);
      setCurrentMonth(12);
    } else {
      setCurrentMonth(prev => prev - 1);
    }
  }, [currentMonth]);
  
  const goToNextMonth = useCallback(() => {
    if (currentMonth === 12) {
      setCurrentYear(prev => prev + 1);
      setCurrentMonth(1);
    } else {
      setCurrentMonth(prev => prev + 1);
    }
  }, [currentMonth]);
  
  // Swipe handlers
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
    touchEndXRef.current = null;
  }, []);
  
  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    touchEndXRef.current = e.touches[0].clientX;
  }, []);
  
  const handleTouchEnd = useCallback(() => {
    if (touchStartXRef.current === null || touchEndXRef.current === null) return;
    
    const diff = touchStartXRef.current - touchEndXRef.current;
    const minSwipeDistance = 50;
    
    if (Math.abs(diff) > minSwipeDistance) {
      if (diff > 0) {
        goToNextMonth();
      } else {
        goToPrevMonth();
      }
    }
    
    touchStartXRef.current = null;
    touchEndXRef.current = null;
  }, [goToNextMonth, goToPrevMonth]);
  
  // Auto-scroll on mount
  useEffect(() => {
    requestAnimationFrame(() => {
      const main = document.getElementById('app-main');
      if (main) {
        main.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }, []);
  
  // Review handlers
  const handleGoalCheck = (goalId: string, checked: boolean) => {
    if (!monthEnded || !isEditing) return;
    setReview(prev => ({
      ...prev,
      monthlyGoalReviews: prev.monthlyGoalReviews.map(r =>
        r.monthlyGoalId === goalId ? { ...r, checked } : r
      ),
      updatedAt: new Date().toISOString(),
    }));
  };
  
  const handleGoalRate = (goalId: string, rate: number) => {
    if (!monthEnded || !isEditing) return;
    setReview(prev => ({
      ...prev,
      monthlyGoalReviews: prev.monthlyGoalReviews.map(r =>
        r.monthlyGoalId === goalId ? { ...r, selfRate: rate } : r
      ),
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleGoalDifficultyNote = (goalId: string, note: string) => {
    if (!monthEnded || !isEditing) return;
    setReview(prev => ({
      ...prev,
      monthlyGoalReviews: prev.monthlyGoalReviews.map(r =>
        r.monthlyGoalId === goalId ? { ...r, difficultyNote: note } : r
      ),
      updatedAt: new Date().toISOString(),
    }));
  };
  
  const handleQAnswer = (q: 'q1' | 'q2' | 'q3' | 'q4', answer: MonthlyReviewQAnswer) => {
    if (!isEditing || !monthEnded || !hasMonthlyGoals) return;
    setReview(prev => ({
      ...prev,
      [q]: answer,
      updatedAt: new Date().toISOString(),
    }));
  };
  
  const handleFeedback = (text: string) => {
    if (!isEditing || !monthEnded || !hasMonthlyGoals) return;
    setReview(prev => ({
      ...prev,
      selfFeedback: text,
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleSatisfactionChange = (rating: number) => {
    if (!isEditing || !monthEnded || !hasMonthlyGoals) return;
    
    // 같은 버튼을 다시 누르면 선택 해제 (0으로)
    const newRating = review.satisfaction === rating ? 0 : rating;
    
    setReview(prev => ({
      ...prev,
      satisfaction: newRating,
      updatedAt: new Date().toISOString(),
    }));
  };
  
  // Calculate totals
  const allGoalsRated = review.monthlyGoalReviews.every(r => r.selfRate > 0);
  const monthlyGoalAvg = useMemo(() => {
    const rates = review.monthlyGoalReviews.map(r => r.selfRate).filter(r => r > 0);
    if (rates.length === 0) return 0;
    return Math.round(rates.reduce((a, b) => a + b, 0) / rates.length);
  }, [review.monthlyGoalReviews]);

  const bonusPoint = useMemo(() => {
    if (monthlyWeeklyAvgRate > 70) return 20;
    if (monthlyWeeklyAvgRate > 50) return 10;
    return 0;
  }, [monthlyWeeklyAvgRate]);

  const totalRate = monthlyGoalAvg + bonusPoint;

  const allQuestionsAnswered = review.q1 && review.q2 && review.q3 && review.q4;
  const canSave = monthEnded && hasMonthlyGoals && allGoalsRated && allQuestionsAnswered;

  const handleSettle = () => {
    if (!canSave) return;
    const updatedReview: MonthlyReview = {
      ...review,
      monthlyGoalAvg,
      monthlyWeeklyAvgRate,
      monthlyScheduleFillRate,
      bonusPoint,
      totalRate,
      isSaved: true,
      savedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    saveMonthlyReview(updatedReview);
    setReview(updatedReview);
    setIsEditing(false);
    setShowCompleteModal(true);
    
    // Mark this month as completed in the prompt state
    // Only save when user actually completes the settlement for the previous month (last month)
    // This works regardless of how the user navigated to this page (via popup or directly)
    const monthKey = formatYearMonth(currentYear, currentMonth);
    
    // Check if this monthKey is the previous month (last month that ended)
    const systemDateObj = parseDate(systemDate);
    let prevYear = systemDateObj.getFullYear();
    let prevMonth = systemDateObj.getMonth(); // 0-based, so this is previous month
    if (prevMonth === 0) {
      prevMonth = 12;
      prevYear -= 1;
    }
    const previousMonthKey = formatYearMonth(prevYear, prevMonth);
    
    // Only save completedMonthKey if this is the previous month
    // This ensures that completing last month's settlement prevents the popup from showing
    if (monthKey === previousMonthKey) {
      updateCompletedMonthKey(monthKey);
    }
  };
  
  const handleEdit = () => {
    setIsEditing(true);
  };
  
  
  // Get Q option color
  const getQOptionColor = (option: string) => {
    switch (option) {
      case '매우': return 'text-red-600';
      case '조금': return 'text-orange-600';
      case '별로': return 'text-yellow-600';
      case '전혀': return 'text-green-600';
      default: return 'text-gray-600';
    }
  };
  
  return (
    <div className="bg-gray-50 min-h-full pb-24">
      {/* 상단 영역 */}
      <div className="bg-white border-b border-gray-200 px-4 py-3 sticky top-0 z-10">
        <div className="flex items-center justify-center">
          <h1 className="text-lg font-bold text-gray-800">월간 결산</h1>
        </div>
      </div>

      {/* 스와이프 영역 */}
      <div
        ref={containerRef}
        className="px-4 py-6"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* 현재 월 표시 */}
        <div className="text-center mb-4">
          <span className="text-sm text-gray-400">{currentYear}년</span>
          <div className="flex items-center justify-center gap-8">
            <button
              onClick={goToPrevMonth}
              disabled={showPastYearPlaceholder}
              className={showPastYearPlaceholder ? 'text-gray-200 cursor-not-allowed' : 'text-gray-300 hover:text-gray-400 transition-colors'}
            >
              <ChevronLeft size={32} />
            </button>
            <span className="text-3xl font-bold text-gray-700">
              {showFuturePlaceholder ? '미래 월간' : showPastYearPlaceholder ? '작년 월간' : MONTH_NAMES[currentMonth - 1]}
            </span>
            <button
              onClick={goToNextMonth}
              disabled={showFuturePlaceholder}
              className={showFuturePlaceholder ? 'text-gray-200 cursor-not-allowed' : 'text-gray-300 hover:text-gray-400 transition-colors'}
            >
              <ChevronRight size={32} />
            </button>
          </div>
        </div>
        
        {showFuturePlaceholder ? (
          <div className="flex items-center justify-center min-h-[50vh]">
            <div className="bg-gray-200/60 rounded-2xl p-8 text-center max-w-sm">
              <p className="text-gray-600 font-medium">
                다음 달이 끝나야 결산할 수 있어요!
              </p>
            </div>
          </div>
        ) : showPastYearPlaceholder ? (
          <div className="flex items-center justify-center min-h-[50vh]">
            <div className="bg-gray-200/60 rounded-2xl p-8 text-center max-w-sm">
              <p className="text-gray-600 font-medium">
                작년 결산은 모아보기에서만 확인할 수 있어요!
              </p>
            </div>
          </div>
        ) : (
          // Monthly settlement card
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 space-y-6">
            
            {/* 2.1) Weekly goal achievement average bar chart */}
            <div>
              <h3 className="text-sm font-bold text-gray-700 mb-3">주간별 목표 달성률</h3>
              <div className="relative">
                {/* Y-axis labels */}
                <div className="absolute left-0 top-0 bottom-0 w-8 flex flex-col justify-between text-xs text-gray-400 pr-1">
                  <span>100%</span>
                  <span className="invisible">50%</span>
                  <span>0%</span>
                </div>
                {/* Chart area */}
                <div className="ml-10">
                  <div className="border-l-2 border-b-2 border-gray-300">
                    <div className="flex justify-around items-end h-32 px-2 py-2">
                      {weeklyGoalAverages.map((rate, idx) => {
                        const height = Math.min(Math.round((rate / 100) * 100), 100);
                        return (
                          <div key={ownedWeeks[idx] || idx} className="flex flex-col items-center gap-1">
                            <div className="relative w-8 h-24 flex items-end justify-center">
                              <div
                                className="w-full rounded-t"
                                style={{
                                  height: `${height}%`,
                                  backgroundColor: DIDIT_BLUE,
                                  minHeight: rate > 0 ? '8px' : '0',
                                }}
                              >
                                {rate > 0 && (
                                  <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-xs font-bold text-gray-700">
                                    {rate}%
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  {/* X-axis labels (outside the chart) */}
                  <div className="flex justify-around px-2 pt-1">
                    {weeklyGoalAverages.map((rate, idx) => (
                      <span key={ownedWeeks[idx] || idx} className="text-xs text-gray-500 w-8 text-center">
                        W{idx + 1}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            
            {/* 2.2) 월간 일정 작성률 */}
            <div>
              <h3 className="text-sm font-bold text-gray-700 mb-2">월간 일정 작성률</h3>
              <p className="text-sm text-gray-600 mb-2">
                한 달 동안 {monthlyScheduleFillRate}% 일정을 작성했어요!
              </p>
              <CompletionBar percent={monthlyScheduleFillRate} color="blue" />
            </div>
            
            {/* 2.3) 월간 목표 리뷰 */}
            <div>
              <h3 className="text-sm font-bold text-gray-700 mb-3">월간 목표 리뷰</h3>
              
              {!hasMonthlyGoals ? (
                <p className="text-sm text-gray-500 text-center py-4">
                  작성된 월간 목표가 없어 결산할 수 없어요.
                </p>
              ) : (
                <div className="space-y-3">
                  {monthlyGoalsList.map((goal) => {
                    const reviewItem = review.monthlyGoalReviews.find(r => r.monthlyGoalId === goal.id);
                    return (
                      <div key={goal.id} className="p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            checked={reviewItem?.checked || false}
                            onChange={(e) => handleGoalCheck(goal.id, e.target.checked)}
                            disabled={!monthEnded || !isEditing || !hasMonthlyGoals}
                            className="w-5 h-5 rounded border-gray-300 bg-white accent-[#0cc0df]"
                          />
                          <span className="flex-1 text-sm text-gray-700">{goal.text}</span>
                          <select
                            value={reviewItem?.selfRate || ''}
                            onChange={(e) => handleGoalRate(goal.id, Number(e.target.value))}
                            disabled={!monthEnded || !isEditing || !hasMonthlyGoals}
                            className="px-2 py-1 text-sm border border-gray-300 rounded bg-white disabled:bg-gray-100"
                          >
                            <option value="">달성률</option>
                            {[0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map(v => (
                              <option key={v} value={v}>{v}%</option>
                            ))}
                          </select>
                        </div>
                        {/* 텍스트박스: 달성률이 선택되면 표시 */}
                        {reviewItem && reviewItem.selfRate > 0 && (
                          <div className="mt-2">
                            <textarea
                              value={reviewItem.difficultyNote || ''}
                              onChange={(e) => handleGoalDifficultyNote(goal.id, e.target.value)}
                              placeholder="어떤 것이 힘들었나요?"
                              disabled={!monthEnded || !isEditing || !hasMonthlyGoals}
                              rows={2}
                              className="w-full px-3 py-2 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-[#0cc0df] disabled:bg-gray-100 placeholder:text-gray-400 resize-none"
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 만족도 */}
            <div>
              <h4 className="text-sm font-bold text-gray-700 mb-3">만족도</h4>
              <div className="flex gap-2 justify-center">
                {[1, 2, 3, 4, 5].map((rating) => {
                  const isSelected = review.satisfaction === rating;
                  return (
                    <button
                      key={rating}
                      onClick={() => handleSatisfactionChange(rating)}
                      disabled={!isEditing || !monthEnded || !hasMonthlyGoals}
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
              
              {[
                { key: 'q1' as const, text: '목표에 비해 시간이 얼마나 부족했나요?' },
                { key: 'q2' as const, text: '목표가 과했다고 생각되나요?' },
                { key: 'q3' as const, text: '동기가 불분명한 목표가 있었나요?' },
                { key: 'q4' as const, text: '목표가 구체적이지 않았다 생각되나요?' },
              ].map(({ key, text }) => (
                <div key={key}>
                  <p className="text-sm text-gray-700 mb-2">{text}</p>
                  <div className="flex gap-2">
                    {(['매우', '조금', '별로', '전혀'] as const).map(option => (
                      <button
                        key={option}
                        onClick={() => handleQAnswer(key, option)}
                        disabled={!isEditing || !monthEnded || !hasMonthlyGoals}
                        className={`px-3 py-1 text-sm rounded border ${
                          review[key] === option
                            ? `${getQOptionColor(option)} border-current font-bold`
                            : 'border-gray-300 text-gray-600'
                        } disabled:opacity-50`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* 셀프 피드백 */}
            <div>
              <h4 className="text-sm font-bold text-gray-700 mb-2">셀프 피드백</h4>
              <textarea
                value={review.selfFeedback || ''}
                onChange={(e) => handleFeedback(e.target.value)}
                disabled={!isEditing || !monthEnded || !hasMonthlyGoals}
                placeholder={`다음 목표 설정 때 어떤 것을 기억하면 좋을까요?\nex) 독서하기를 버스에서 책 펼치기로 바꿔야겠다\n운동하기 말고 운동 유튜브 틀기로 바꿔야겠다`}
                className="w-full h-24 p-3 text-sm border border-gray-300 rounded-lg resize-none disabled:bg-gray-100"
              />
            </div>

            {/* 안내 문구 */}
            {!monthEnded && hasMonthlyGoals && (
              <p className="text-sm text-gray-500 text-center mb-2">
                한 달이 끝나야 결산할 수 있어요!
              </p>
            )}

            {/* 결산하기/수정하기 버튼 */}
            <button
              onClick={isEditing ? handleSettle : handleEdit}
              disabled={isEditing && (!monthEnded || !hasMonthlyGoals || !canSave)}
              className={`w-full py-3 rounded-lg font-medium ${
                isEditing && monthEnded && hasMonthlyGoals && canSave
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
    </div>
  );
}
