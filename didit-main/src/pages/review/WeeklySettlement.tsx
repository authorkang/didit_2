import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { loadGoalSettings } from '../../lib/goalStorage';
import { getYearFromYYYYMMDD, getOwnedWeeksForMonth } from '../../lib/goalDateUtils';
import { getSystemDateString, getSystemDate } from '../../lib/dateUtils';
import { getWeekKey, getPrevWeekKey, getNextWeekKey, isWeekReviewable, getOwnerMonthOfWeek } from '../../lib/goalDateUtils';
import WeeklyReviewCard from '../../components/review/WeeklyReviewCard';

export default function WeeklySettlement() {
  const location = useLocation();
  const settings = loadGoalSettings();
  const baseYear = settings ? getYearFromYYYYMMDD(settings.effectiveBaseDate) : new Date().getFullYear();
  const systemDate = getSystemDateString();
  
  // Calculate anchor weekKey from systemDate (Monday of current week)
  // But if location.state provides anchorWeekKey, use that instead
  const anchorWeekKey = useMemo(() => {
    const state = location.state as { anchorWeekKey?: string } | null;
    if (state?.anchorWeekKey) {
      return state.anchorWeekKey;
    }
    return getWeekKey(getSystemDate());
  }, [location.state]);
  
  // Current weekKey state
  const [currentWeekKey, setCurrentWeekKey] = useState<string>(anchorWeekKey);
  
  // Update currentWeekKey when anchorWeekKey changes (e.g., from navigation state)
  useEffect(() => {
    setCurrentWeekKey(anchorWeekKey);
  }, [anchorWeekKey]);
  
  // Get owner month of current week
  const currentOwner = useMemo(() => {
    return getOwnerMonthOfWeek(currentWeekKey);
  }, [currentWeekKey]);
  
  // Swipe handling
  const touchStartXRef = useRef<number | null>(null);
  const touchEndXRef = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Check if week is reviewable
  const isReviewable = useMemo(() => {
    return isWeekReviewable(currentWeekKey, systemDate);
  }, [currentWeekKey, systemDate]);
  
  // Check if showing placeholder (future week - not yet reviewable)
  const showFuturePlaceholder = !isReviewable && currentWeekKey > anchorWeekKey;
  
  // Check if showing placeholder (previous year - before anchor year)
  const showPastYearPlaceholder = currentOwner.ownerYear < baseYear;
  
  // Handle touch events for swipe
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
        // Swiped left -> go to next (newer) week
        setCurrentWeekKey(prev => getNextWeekKey(prev));
      } else {
        // Swiped right -> go to previous (older) week
        setCurrentWeekKey(prev => getPrevWeekKey(prev));
      }
    }
    
    touchStartXRef.current = null;
    touchEndXRef.current = null;
  }, []);
  
  // Auto-scroll to top when entering the page
  useEffect(() => {
    const scrollToTop = () => {
      const main = document.getElementById('app-main');
      if (main) {
        main.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };
    
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        scrollToTop();
      });
    });
  }, []);
  
  // Format the week display text
  const yearMonthText = `${currentOwner.ownerYear}년 ${currentOwner.ownerMonth}월`;
  
  // Get week number within owned weeks of the owner month
  const weekText = useMemo(() => {
    const ownedWeeks = getOwnedWeeksForMonth(currentOwner.ownerYear, currentOwner.ownerMonth);
    const weekIndex = ownedWeeks.indexOf(currentWeekKey);
    if (weekIndex >= 0) {
      return `Week ${weekIndex + 1}`;
    }
    // Fallback if week not found in owned weeks
    return 'Week ?';
  }, [currentWeekKey, currentOwner]);
  
  return (
    <div className="bg-gray-50 min-h-full pb-24">
      {/* 상단 영역 */}
      <div className="bg-white border-b border-gray-200 px-4 py-3 sticky top-0 z-10">
        <div className="flex items-center justify-center">
          <h1 className="text-lg font-bold text-gray-800">주간 결산</h1>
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
        {/* 현재 주 표시 */}
        <div className="text-center mb-4">
          {showFuturePlaceholder ? (
            <div className="flex items-center justify-center gap-8">
              <button
                onClick={() => setCurrentWeekKey(prev => getPrevWeekKey(prev))}
                className="text-gray-300 hover:text-gray-400 transition-colors"
              >
                <ChevronLeft size={32} />
              </button>
              <span className="text-3xl font-bold text-gray-700">미래 주간</span>
              <button
                disabled
                className="text-gray-200 cursor-not-allowed"
              >
                <ChevronRight size={32} />
              </button>
            </div>
          ) : showPastYearPlaceholder ? (
            <div className="flex items-center justify-center gap-8">
              <button
                disabled
                className="text-gray-200 cursor-not-allowed"
              >
                <ChevronLeft size={32} />
              </button>
              <span className="text-3xl font-bold text-gray-700">작년 주간</span>
              <button
                onClick={() => setCurrentWeekKey(prev => getNextWeekKey(prev))}
                className="text-gray-300 hover:text-gray-400 transition-colors"
              >
                <ChevronRight size={32} />
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <span className="text-sm text-gray-400">{yearMonthText}</span>
              <div className="flex items-center justify-center gap-8">
                <button
                  onClick={() => setCurrentWeekKey(prev => getPrevWeekKey(prev))}
                  disabled={showPastYearPlaceholder}
                  className={showPastYearPlaceholder ? 'text-gray-200 cursor-not-allowed' : 'text-gray-300 hover:text-gray-400 transition-colors'}
                >
                  <ChevronLeft size={32} />
                </button>
                <span className="text-3xl font-bold text-gray-700">{weekText}</span>
                <button
                  onClick={() => setCurrentWeekKey(prev => getNextWeekKey(prev))}
                  disabled={showFuturePlaceholder}
                  className={showFuturePlaceholder ? 'text-gray-200 cursor-not-allowed' : 'text-gray-300 hover:text-gray-400 transition-colors'}
                >
                  <ChevronRight size={32} />
                </button>
              </div>
            </div>
          )}
        </div>
        
        {showFuturePlaceholder ? (
          // Placeholder for future week
          <div className="flex items-center justify-center min-h-[50vh]">
            <div className="bg-gray-200/60 rounded-2xl p-8 text-center max-w-sm">
              <p className="text-gray-600 font-medium">
                다음 주가 끝나야 결산할 수 있어요!
              </p>
            </div>
          </div>
        ) : showPastYearPlaceholder ? (
          // Placeholder for previous year
          <div className="flex items-center justify-center min-h-[50vh]">
            <div className="bg-gray-200/60 rounded-2xl p-8 text-center max-w-sm">
              <p className="text-gray-600 font-medium">
                작년 결산은 모아보기에서만 확인할 수 있어요!
              </p>
            </div>
          </div>
        ) : (
          // Weekly review card (always expanded)
          <div id={`weekly-review-${currentWeekKey}`}>
            {currentWeekKey ? (
              <WeeklyReviewCard
                weekKey={currentWeekKey}
                initialExpanded={true}
                alwaysExpanded={true}
                hideHeader={true}
              />
            ) : (
              <div className="text-center text-gray-500">주간 데이터를 불러올 수 없습니다.</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

