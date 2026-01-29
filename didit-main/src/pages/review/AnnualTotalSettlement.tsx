import { useState, useEffect, useMemo } from 'react';
import { ThumbsUp } from 'lucide-react';
import SettlementCompleteModal from '../../components/review/SettlementCompleteModal';
import { loadAnnualGoals, loadMonthlyGoals } from '../../lib/goalStorage';
import { getSystemDateString } from '../../lib/dateUtils';
import { getAnnualReview, saveAnnualReview } from '../../lib/reviewStorage';
import { getMonthlyReview } from '../../lib/reviewStorage';
import { formatYearMonth } from '../../lib/goalDateUtils';
import CompletionBar from '../../components/CompletionBar';
import type { AnnualReview, AnnualGoalReviewItem, AnnualReviewQAnswer } from '../../types';
import type { AnnualGoalItem } from '../../types/goals';

const DIDIT_BLUE = '#0cc0df';
const MONTH_NAMES = ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'];

export default function AnnualTotalSettlement() {
  const systemDate = getSystemDateString();
  // Extract year from YYYY-MM-DD format
  const anchorYear = parseInt(systemDate.split('-')[0], 10);

  // Load data
  const annualGoals = loadAnnualGoals();
  const monthlyGoals = loadMonthlyGoals();
  const annualData = annualGoals[String(anchorYear)];
  const annualGoalsList: AnnualGoalItem[] = annualData?.goals || [];

  // Calculate annual schedule fill rate from monthly reviews
  const annualScheduleFillRate = useMemo(() => {
    let totalFillRate = 0;

    for (let month = 1; month <= 12; month++) {
      const monthKey = formatYearMonth(anchorYear, month);
      const monthlyReview = getMonthlyReview(monthKey);
      // Use monthlyScheduleFillRate if saved, otherwise 0
      if (monthlyReview && monthlyReview.isSaved && monthlyReview.monthlyScheduleFillRate !== undefined) {
        totalFillRate += monthlyReview.monthlyScheduleFillRate;
      }
      // If no monthly review, treat as 0 (as per requirements)
    }

    // Always divide by 12 (as per requirements)
    return Math.round(totalFillRate / 12);
  }, [anchorYear]);

  // Load or initialize review
  const existingReview = getAnnualReview(anchorYear);
  const [review, setReview] = useState<AnnualReview>(() => {
    if (existingReview) {
      // Sync annualGoals with current annualGoalsList
      const currentGoalIds = new Set(annualGoalsList.map(g => g.id));
      const existingGoalIds = new Set(existingReview.annualGoals.map(g => g.annualGoalId));
      
      // Add new goals that don't exist in review
      const newGoals = annualGoalsList
        .filter(g => !existingGoalIds.has(g.id))
        .map(g => ({
          annualGoalId: g.id,
          checked: false,
          selfRate: 0,
        }));
      
      // Keep existing goals and add new ones
      const syncedGoals = [
        ...existingReview.annualGoals.filter(g => currentGoalIds.has(g.annualGoalId)),
        ...newGoals,
      ];
      
      return {
        ...existingReview,
        annualGoals: syncedGoals,
      };
    }

    return {
      year: anchorYear,
      annualGoals: annualGoalsList.map((goal) => ({
        annualGoalId: goal.id,
        checked: false,
        selfRate: 0,
      })),
      annualScheduleFillRate: 0, // Will be updated by useEffect
      isSaved: false,
      updatedAt: new Date().toISOString(),
    };
  });

  const [isEditing, setIsEditing] = useState(!review.isSaved);
  const [showCompleteModal, setShowCompleteModal] = useState(false);

  // Update review when annualScheduleFillRate changes
  useEffect(() => {
    setReview(prev => ({
      ...prev,
      annualScheduleFillRate,
    }));
  }, [annualScheduleFillRate]);

  // Handlers
  const handleGoalCheck = (goalId: string, checked: boolean) => {
    if (!isEditing) return;
    setReview(prev => ({
      ...prev,
      annualGoals: prev.annualGoals.map(g =>
        g.annualGoalId === goalId ? { ...g, checked } : g
      ),
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleGoalRate = (goalId: string, rate: number) => {
    if (!isEditing) return;
    setReview(prev => ({
      ...prev,
      annualGoals: prev.annualGoals.map(g =>
        g.annualGoalId === goalId ? { ...g, selfRate: rate } : g
      ),
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleGoalDifficultyText = (goalId: string, text: string) => {
    if (!isEditing) return;
    setReview(prev => ({
      ...prev,
      annualGoals: prev.annualGoals.map(g =>
        g.annualGoalId === goalId ? { ...g, difficultyText: text } : g
      ),
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleGoalSatisfaction = (goalId: string, rating: number) => {
    if (!isEditing) return;
    // Toggle if same rating clicked
    const currentGoal = review.annualGoals.find(g => g.annualGoalId === goalId);
    const newRating = currentGoal?.satisfaction === rating ? 0 : rating;
    setReview(prev => ({
      ...prev,
      annualGoals: prev.annualGoals.map(g =>
        g.annualGoalId === goalId ? { ...g, satisfaction: newRating } : g
      ),
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleQuestionChange = (question: keyof AnnualReview, answer: AnnualReviewQAnswer) => {
    if (!isEditing) return;
    setReview(prev => ({
      ...prev,
      [question]: answer,
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleSelfFeedbackChange = (text: string) => {
    if (!isEditing) return;
    setReview(prev => ({
      ...prev,
      selfFeedback: text,
      updatedAt: new Date().toISOString(),
    }));
  };

  const canSave = useMemo(() => {
    // Both annual goals must have selfRate selected
    const allRatesSelected = review.annualGoals.every(g => g.selfRate > 0);
    // All 4 questions answered
    const allQuestionsAnswered = review.q1 && review.q2 && review.q3 && review.q4;
    return allRatesSelected && !!allQuestionsAnswered;
  }, [review]);

  const handleSettle = () => {
    if (!canSave) return;
    const finalReview: AnnualReview = {
      ...review,
      isSaved: true,
      savedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    saveAnnualReview(finalReview);
    setReview(finalReview);
    setIsEditing(false);
    setShowCompleteModal(true);
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const getQuestionColor = (answer: AnnualReviewQAnswer): string => {
    switch (answer) {
      case '매우': return 'text-red-600';
      case '조금': return 'text-orange-600';
      case '별로': return 'text-yellow-600';
      case '전혀': return 'text-green-600';
    }
  };

  // Auto-scroll to top on mount
  useEffect(() => {
    const main = document.getElementById('app-main');
    if (main) {
      main.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  return (
    <div className="bg-gray-50 min-h-full pb-24">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-3 sticky top-0 z-10">
        <div className="flex items-center justify-center">
          <h1 className="text-lg font-bold text-gray-800">총 결산</h1>
        </div>
      </div>

      {/* Main Card */}
      <div className="px-4 py-6">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-6">
          {/* Header */}
          <h2 className="text-3xl font-extrabold gradient-text text-center">
            {anchorYear}년 총 결산
          </h2>

          {/* 1) YYYY년 목표 리뷰 */}
          <div>
            <h3 className="text-sm font-bold text-gray-700 mb-3">{anchorYear}년 목표 리뷰</h3>
            
            {annualGoalsList.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">
                연간 목표가 아직 없어요.
              </p>
            ) : (
              <div className="space-y-3">
                {annualGoalsList.map((goal) => {
                  let reviewItem = review.annualGoals.find(r => r.annualGoalId === goal.id);
                  // If review item doesn't exist, create a default one
                  if (!reviewItem) {
                    reviewItem = {
                      annualGoalId: goal.id,
                      checked: false,
                      selfRate: 0,
                    };
                  }

                  return (
                    <div key={goal.id} className="p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={reviewItem.checked}
                          onChange={(e) => handleGoalCheck(goal.id, e.target.checked)}
                          disabled={!isEditing}
                          className="w-5 h-5 rounded border-gray-300 bg-white accent-[#0cc0df]"
                        />
                        <span className="flex-1 text-sm font-bold text-gray-700">{goal.text}</span>
                        <select
                          value={reviewItem.selfRate || ''}
                          onChange={(e) => handleGoalRate(goal.id, Number(e.target.value))}
                          disabled={!isEditing}
                          className="px-2 py-1 text-sm border border-gray-300 rounded bg-white disabled:bg-gray-100"
                        >
                          <option value="">달성률</option>
                          {[0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map(v => (
                            <option key={v} value={v}>{v}%</option>
                          ))}
                        </select>
                      </div>

                      {/* Difficulty textarea and satisfaction - shown when selfRate is selected */}
                      {reviewItem.selfRate > 0 && (
                        <div className="mt-3 space-y-3">
                          {/* Difficulty textarea */}
                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">
                              어떤 것이 힘들었나요?
                            </label>
                            <textarea
                              value={reviewItem.difficultyText || ''}
                              onChange={(e) => handleGoalDifficultyText(goal.id, e.target.value)}
                              placeholder="어떤 것이 힘들었나요?"
                              disabled={!isEditing}
                              rows={2}
                              className="w-full px-3 py-2 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-[#0cc0df] disabled:bg-gray-100 placeholder:text-gray-400 resize-none"
                            />
                          </div>

                          {/* Satisfaction rating */}
                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-2">
                              만족도
                            </label>
                            <div className="flex gap-2 justify-center">
                              {[1, 2, 3, 4, 5].map((rating) => {
                                const isSelected = reviewItem.satisfaction === rating;
                                return (
                                  <button
                                    key={rating}
                                    onClick={() => handleGoalSatisfaction(goal.id, rating)}
                                    disabled={!isEditing}
                                    className={`transition-all ${
                                      isSelected
                                        ? 'scale-110 drop-shadow-lg'
                                        : 'opacity-40 hover:opacity-60'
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
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* 2) 올해 업적 */}
          <div>
            <h3 className="text-sm font-bold text-gray-700 mb-3">
              올 한 해 이렇게 많은 것들을 이뤘어요!
            </h3>
            <div className="space-y-2">
              {MONTH_NAMES.map((monthName, index) => {
                const month = index + 1;
                const monthKey = formatYearMonth(anchorYear, month);
                const monthlyData = monthlyGoals[monthKey];
                const monthlyGoalsList = monthlyData?.goals || [];
                const monthlyReview = getMonthlyReview(monthKey);
                
                // Calculate average rate from monthly goal reviews
                let rateDisplay = '미결산';
                if (monthlyReview && monthlyReview.isSaved && monthlyReview.monthlyGoalReviews) {
                  const rates = monthlyReview.monthlyGoalReviews
                    .map(r => r.selfRate)
                    .filter(r => r > 0);
                  if (rates.length > 0) {
                    const avgRate = Math.round(rates.reduce((a, b) => a + b, 0) / rates.length);
                    rateDisplay = `${avgRate}%`;
                  }
                }

                return (
                  <div key={month} className="flex items-center gap-3 p-2 bg-gray-50 rounded-lg">
                    <span className="text-sm font-bold text-[#0cc0df] flex-shrink-0 w-12">
                      {monthName}
                    </span>
                    <div className="flex-1">
                      {monthlyGoalsList.length > 0 ? (
                        <div className="text-sm font-bold text-gray-700">
                          {monthlyGoalsList.map((goal, idx) => (
                            <span key={goal.id}>
                              {goal.text}
                              {idx < monthlyGoalsList.length - 1 && <br />}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-sm font-bold text-gray-700">월간 목표 미작성</span>
                      )}
                    </div>
                    <span className={`text-sm font-bold flex-shrink-0 ${
                      rateDisplay === '미결산'
                        ? 'text-gray-400'
                        : 'gradient-text'
                    }`}>
                      {rateDisplay}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3) 연간 일정 작성률 */}
          <div>
            <h3 className="text-sm font-bold text-gray-700 mb-2">연간 일정 작성률</h3>
            <p className="text-sm text-gray-600 mb-2">
              {review.annualScheduleFillRate >= 50
                ? `대단해요! 한 해 동안 ${review.annualScheduleFillRate}% 일정을 작성했어요!`
                : `한 해 ${review.annualScheduleFillRate}% 일정을 작성했어요!`}
            </p>
            <CompletionBar percent={review.annualScheduleFillRate} color="blue" />
          </div>

          {/* 4) 목표 설정 피드백 */}
          <div>
            <h3 className="text-sm font-bold text-gray-700 mb-3">목표 설정 피드백</h3>
            <div className="space-y-3">
              {[
                { key: 'q1' as const, text: '목표에 비해 시간이 얼마나 부족했나요?' },
                { key: 'q2' as const, text: '목표가 과했다고 생각되나요?' },
                { key: 'q3' as const, text: '동기가 불분명한 목표가 있었나요?' },
                { key: 'q4' as const, text: '목표가 구체적이지 않았다 생각되나요?' },
              ].map(({ key, text }) => (
                <div key={key}>
                  <p className="text-sm text-gray-700 mb-2">{text}</p>
                  <div className="flex gap-2">
                    {(['매우', '조금', '별로', '전혀'] as AnnualReviewQAnswer[]).map((answer) => (
                      <button
                        key={answer}
                        onClick={() => handleQuestionChange(key, answer)}
                        disabled={!isEditing}
                        className={`px-3 py-1 text-sm rounded border ${
                          review[key] === answer
                            ? `${getQuestionColor(answer)} border-current font-bold`
                            : 'border-gray-300 text-gray-600'
                        } disabled:bg-gray-100 disabled:cursor-not-allowed`}
                      >
                        {answer}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 5) 셀프 피드백 */}
          <div>
            <h3 className="text-sm font-bold text-gray-700 mb-2">셀프 피드백</h3>
            <textarea
              value={review.selfFeedback || ''}
              onChange={(e) => handleSelfFeedbackChange(e.target.value)}
              placeholder={`Goodbye, ${anchorYear}! 어떤 다짐으로 올해를 마무리 할까요?`}
              disabled={!isEditing}
              rows={4}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-[#0cc0df] disabled:bg-gray-100 placeholder:text-gray-400 resize-none"
            />
          </div>

          {/* 6) 결산하기 버튼 */}
          <div className="pt-4 border-t border-gray-200">
            {isEditing ? (
              <button
                onClick={handleSettle}
                disabled={!canSave}
                className={`w-full py-3 rounded-lg font-medium ${
                  canSave
                    ? 'bg-[#0cc0df] text-white hover:bg-[#0aa8c4]'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
              >
                결산하기
              </button>
            ) : (
              <button
                onClick={handleEdit}
                className="w-full py-3 rounded-lg font-medium bg-gray-200 text-gray-700 hover:bg-gray-300"
              >
                수정하기
              </button>
            )}
          </div>
        </div>

        {/* 결산 완료 모달 */}
        <SettlementCompleteModal
          isOpen={showCompleteModal}
          onClose={() => setShowCompleteModal(false)}
        />
      </div>
    </div>
  );
}

