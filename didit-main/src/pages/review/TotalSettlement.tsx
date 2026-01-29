import { useState, useMemo, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { loadGoalSettings } from '../../lib/goalStorage';
import { getYearFromYYYYMMDD, getMonthFromYYYYMMDD, getOwnedWeeksForMonth } from '../../lib/goalDateUtils';
import { getSystemDateString } from '../../lib/dateUtils';
import WeeklyReviewCard from '../../components/review/WeeklyReviewCard';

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

export default function TotalSettlement() {
  const location = useLocation();
  const settings = loadGoalSettings();
  const baseYear = settings ? getYearFromYYYYMMDD(settings.effectiveBaseDate) : new Date().getFullYear();
  const systemDate = getSystemDateString();
  const hasScrolledRef = useRef(false);
  
  const [selectedYear, setSelectedYear] = useState(baseYear);
  
  // 각 월별로 모든 주간 카드 펼침 상태 관리 (weekKey -> boolean)
  const [expandedWeeksByMonth, setExpandedWeeksByMonth] = useState<Record<string, Record<string, boolean>>>({});
  
  // 특정 월의 모든 주간 카드가 모두 펼쳐져 있는지 확인
  const areAllWeeksExpanded = (monthNum: number, ownedWeeks: string[]): boolean => {
    const monthKey = `${selectedYear}-${monthNum}`;
    const expanded = expandedWeeksByMonth[monthKey];
    if (!expanded) return false;
    return ownedWeeks.every(weekKey => expanded[weekKey] === true);
  };
  
  // 특정 월의 모든 주간 카드 펼치기/접기 토글
  const toggleAllWeeks = (monthNum: number, ownedWeeks: string[]) => {
    const monthKey = `${selectedYear}-${monthNum}`;
    const allExpanded = areAllWeeksExpanded(monthNum, ownedWeeks);
    
    setExpandedWeeksByMonth(prev => ({
      ...prev,
      [monthKey]: ownedWeeks.reduce((acc, weekKey) => {
        acc[weekKey] = !allExpanded;
        return acc;
      }, {} as Record<string, boolean>),
    }));
  };

  // anchorDate 계산 (Calendar와 동일한 로직)
  const anchorDate = useMemo(() => {
    if (settings?.goalMode === 'NEW_YEAR') {
      return `${selectedYear}-01-01`;
    }
    return systemDate;
  }, [settings, selectedYear, systemDate]);

  // anchorDate의 월 추출
  const anchorMonth = useMemo(() => {
    if (settings?.goalMode === 'NEW_YEAR') {
      return 1; // 1월 1일
    }
    return getMonthFromYYYYMMDD(systemDate);
  }, [settings, systemDate]);

  // 앵커 월 카드로 자동 스크롤
  useEffect(() => {
    if (location.pathname === '/review/total' && !hasScrolledRef.current) {
      const scrollToAnchorMonth = () => {
        const main = document.getElementById('app-main');
        const element = document.getElementById(`month-card-${anchorMonth}`);
        if (main && element) {
          const mainRect = main.getBoundingClientRect();
          const elementRect = element.getBoundingClientRect();
          const delta = elementRect.top - mainRect.top;
          
          const stickyHeaderHeight = 60; // 상단 고정 헤더 높이
          main.scrollTo({
            top: main.scrollTop + delta - stickyHeaderHeight,
            behavior: 'smooth',
          });
          hasScrolledRef.current = true;
        }
      };

      // DOM 렌더링 후 스크롤
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          scrollToAnchorMonth();
        });
      });
    }
  }, [location.pathname, anchorMonth]);

  // selectedYear 변경 시 스크롤 초기화
  useEffect(() => {
    hasScrolledRef.current = false;
  }, [selectedYear]);

  // anchorDate 사용 (린터 경고 방지)
  void anchorDate;

  return (
    <div className="bg-gray-50 min-h-full pb-24">
      {/* 상단 영역 */}
      <div className="bg-white border-b border-gray-200 px-4 py-3 sticky top-0 z-10">
        <div className="flex items-center justify-between">
          {/* 연도 드롭다운 */}
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="px-3 py-2 rounded-lg border border-gray-300 bg-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#0cc0df]"
          >
            <option value={baseYear - 1}>{baseYear - 1}</option>
            <option value={baseYear}>{baseYear}</option>
          </select>
          
          {/* 타이틀 */}
          <h1 className="text-lg font-bold text-gray-800">모아보기</h1>
          
          {/* 빈 공간 (균형을 위해) */}
          <div className="w-20" />
        </div>
      </div>

      {/* 콘텐츠 영역 */}
      <div className="px-4 py-6">
        <div className="space-y-6">
          {MONTH_NAMES.map((monthName, index) => {
            const monthNum = index + 1;
            
            return (
              <div key={monthNum} id={`month-card-${monthNum}`} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
                {/* 월 헤더 */}
                <h2 className="text-4xl font-bold text-[#0cc0df] mb-4 text-center">
                  {monthName}
                </h2>

                {/* 모든 주간 펼치기/접기 버튼 */}
                <div className="flex justify-end mb-4">
                  <button
                    onClick={() => {
                    const ownedWeeks = getOwnedWeeksForMonth(selectedYear, monthNum);
                    toggleAllWeeks(monthNum, ownedWeeks);
                  }}
                    className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700 transition-colors"
                  >
                    {(() => {
                      const ownedWeeks = getOwnedWeeksForMonth(selectedYear, monthNum);
                      return (
                        <>
                          <span>{areAllWeeksExpanded(monthNum, ownedWeeks) ? '모든 주간 접기' : '모든 주간 펼치기'}</span>
                          {areAllWeeksExpanded(monthNum, ownedWeeks) ? (
                            <ChevronUp size={14} />
                          ) : (
                            <ChevronDown size={14} />
                          )}
                        </>
                      );
                    })()}
                  </button>
                </div>

                {/* Owned weeks 주간 리뷰 카드 */}
                <div className="space-y-4">
                  {(() => {
                    try {
                      const ownedWeeks = getOwnedWeeksForMonth(selectedYear, monthNum);
                      if (!ownedWeeks || ownedWeeks.length === 0) {
                        return null;
                      }
                      return ownedWeeks.map((weekKey, index) => {
                        const monthKey = `${selectedYear}-${monthNum}`;
                        const isExpanded = expandedWeeksByMonth[monthKey]?.[weekKey] ?? false;
                        
                        return (
                          <WeeklyReviewCard
                            key={weekKey}
                            weekKey={weekKey}
                            monthCardId={`month-card-${monthNum}`}
                            initialExpanded={isExpanded}
                            onExpandedChange={(expanded) => {
                              setExpandedWeeksByMonth(prev => {
                                const current = prev[monthKey] || {};
                                return {
                                  ...prev,
                                  [monthKey]: {
                                    ...current,
                                    [weekKey]: expanded,
                                  },
                                };
                              });
                            }}
                          />
                        );
                      });
                    } catch (error) {
                      console.error('Error rendering weeks for month', monthNum, error);
                      return null;
                    }
                  })()}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

