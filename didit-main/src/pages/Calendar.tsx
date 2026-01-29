import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { Calendar as CalendarIcon, CalendarDays } from 'lucide-react';
import { useDailyStore } from '../hooks/useDailyStore';
import { loadGoalSettings } from '../lib/goalStorage';
import { getYearFromYYYYMMDD } from '../lib/goalDateUtils';
import { getSystemDateString, parseDate, formatDate, formatMonthDay, getDayOfWeek, getDayName } from '../lib/dateUtils';
import ChecklistEditor from '../components/ChecklistEditor';
import MonthlyView from '../components/calendar/MonthlyView';
import CompletionBar, { getCompletionRate } from '../components/CompletionBar';
import type { CalendarViewMode } from '../types';

export default function Calendar() {
  const location = useLocation();
  const store = useDailyStore();
  const settings = loadGoalSettings();
  const systemDate = getSystemDateString();
  const shouldResetYearRef = useRef<boolean>(false);
  const clickedDateRef = useRef<string | null>(null);

  // 기준 연도 계산
  const baseYear = settings ? getYearFromYYYYMMDD(settings.effectiveBaseDate) : new Date().getFullYear();
  
  // 연도 선택 (전년도, 기준연도만)
  const [selectedYear, setSelectedYear] = useState(baseYear);
  
  // 보기 모드
  const [viewMode, setViewMode] = useState<CalendarViewMode>('DAILY');

  // anchorDate 계산
  const anchorDate = useMemo(() => {
    if (settings?.goalMode === 'NEW_YEAR') {
      return `${selectedYear}-01-01`;
    }
    return systemDate;
  }, [settings, selectedYear, systemDate]);

  // 해당 연도의 모든 날짜 생성 (1월 1일 ~ 12월 31일)
  const allDates = useMemo(() => {
    const dates: string[] = [];
    for (let month = 1; month <= 12; month++) {
      const daysInMonth = new Date(selectedYear, month, 0).getDate();
      for (let day = 1; day <= daysInMonth; day++) {
        dates.push(`${selectedYear}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`);
      }
    }
    return dates;
  }, [selectedYear]);

  // 자동 스크롤 함수 (일간 모드)
  const scrollToAnchorDate = useCallback(() => {
    if (viewMode === 'DAILY') {
      setTimeout(() => {
        const main = document.getElementById('app-main');
        const element = document.getElementById(`daily-${anchorDate}`);
        if (main && element) {
          const mainRect = main.getBoundingClientRect();
          const elementRect = element.getBoundingClientRect();
          const delta = elementRect.top - mainRect.top;
          
          const stickyHeaderHeight = 60; // 상단 고정 헤더 높이
          main.scrollTo({
            top: main.scrollTop + delta - stickyHeaderHeight,
            behavior: 'smooth',
          });
        }
      }, 100);
    }
  }, [viewMode, anchorDate]);

  // 앵커 날짜의 월 계산
  const anchorMonth = useMemo(() => {
    const date = parseDate(anchorDate);
    return date.getMonth() + 1; // 1-12
  }, [anchorDate]);

  // 자동 스크롤 함수 (월간 모드) - 앵커 월 카드로 스크롤
  const scrollMonthlyToAnchorMonth = useCallback(() => {
    const main = document.getElementById('app-main');
    const annualGoalsHeader = document.getElementById('annual-goals-header');
    const monthCard = document.getElementById(`month-card-${anchorMonth}`);
    
    if (!main || !annualGoalsHeader || !monthCard) return;

    // annual-goals-header의 높이 계산
    const annualHeaderRect = annualGoalsHeader.getBoundingClientRect();
    const annualHeaderHeight = annualHeaderRect.height;
    
    // monthCard의 위치 계산
    const mainRect = main.getBoundingClientRect();
    const monthCardRect = monthCard.getBoundingClientRect();
    const delta = monthCardRect.top - mainRect.top;
    
    const stickyHeaderHeight = 60; // 상단 고정 헤더 높이
    // annual-goals-header 아래에 monthCard 헤더가 보이도록 스크롤
    main.scrollTo({
      top: main.scrollTop + delta - stickyHeaderHeight - annualHeaderHeight,
      behavior: 'smooth',
    });
  }, [anchorMonth]);

  // 자동 스크롤 (페이지 진입 시 또는 연도/모드 변경 시)
  useEffect(() => {
    if (location.pathname === '/calendar') {
      if (viewMode === 'MONTHLY') {
        // MONTHLY 모드: requestAnimationFrame으로 DOM 렌더링 후 앵커 월 카드로 스크롤
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            scrollMonthlyToAnchorMonth();
          });
        });
      } else if (viewMode === 'DAILY') {
        // DAILY 모드: 클릭한 날짜가 있으면 해당 날짜로, 없으면 anchorDate로 스크롤
        if (clickedDateRef.current) {
          const targetDate = clickedDateRef.current;
          clickedDateRef.current = null; // 초기화
          
          setTimeout(() => {
            const main = document.getElementById('app-main');
            const element = document.getElementById(`daily-${targetDate}`);
            if (main && element) {
              const mainRect = main.getBoundingClientRect();
              const elementRect = element.getBoundingClientRect();
              const delta = elementRect.top - mainRect.top;
              
              main.scrollTo({
                top: main.scrollTop + delta - 60, // 상단 헤더 높이 고려
                behavior: 'smooth',
              });
            }
          }, 150);
        } else {
          // 클릭한 날짜가 없으면 기존 anchorDate 스크롤
          scrollToAnchorDate();
        }
      }
    }
  }, [location.pathname, scrollToAnchorDate, scrollMonthlyToAnchorMonth, viewMode]);

  // 하단바 버튼 클릭 시 연도 초기화 및 스크롤
  useEffect(() => {
    const handleCalendarNavigate = () => {
      if (location.pathname === '/calendar') {
        // 월간 모드일 경우 일간 모드로 전환
        if (viewMode === 'MONTHLY') {
          setViewMode('DAILY');
        }
        
        // 연도를 기준 연도로 초기화 (이미 baseYear인 경우에도 스크롤을 위해 플래그 설정)
        shouldResetYearRef.current = true;
        if (selectedYear !== baseYear) {
          setSelectedYear(baseYear);
        } else {
          // 이미 baseYear인 경우에도 즉시 스크롤 실행
          setTimeout(() => {
            scrollToAnchorDate();
            shouldResetYearRef.current = false;
          }, 100);
        }
      }
    };

    window.addEventListener('calendar-navigate', handleCalendarNavigate);
    return () => {
      window.removeEventListener('calendar-navigate', handleCalendarNavigate);
    };
  }, [location.pathname, baseYear, selectedYear, scrollToAnchorDate, viewMode]);

  // selectedYear가 baseYear로 변경되고 하단바 버튼 클릭으로 인한 초기화인 경우 스크롤
  useEffect(() => {
    if (location.pathname === '/calendar' && selectedYear === baseYear && shouldResetYearRef.current) {
      shouldResetYearRef.current = false;
      // 월간 모드일 경우 일간 모드로 전환
      if (viewMode === 'MONTHLY') {
        setViewMode('DAILY');
      }
      // anchorDate가 업데이트된 후 스크롤
      setTimeout(() => {
        scrollToAnchorDate();
      }, 100);
    }
  }, [selectedYear, baseYear, location.pathname, scrollToAnchorDate, viewMode]);

  // 날짜 편집 가능 여부
  const isDateEditable = (date: string): boolean => {
    if (date === systemDate) return true; // 오늘
    const tomorrowDate = parseDate(systemDate);
    tomorrowDate.setDate(tomorrowDate.getDate() + 1);
    const tomorrow = formatDate(tomorrowDate);
    if (date === tomorrow) return true; // 내일
    return false;
  };

  // 날짜가 과거인지
  const isPastDate = (date: string): boolean => {
    return date < systemDate;
  };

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

          {/* 보기 모드 버튼 */}
          <div className="flex gap-2">
            <button
              onClick={() => setViewMode('DAILY')}
              className={`p-2 rounded-lg ${
                viewMode === 'DAILY'
                  ? 'bg-[#0cc0df] text-white'
                  : 'bg-gray-100 text-gray-600'
              }`}
              aria-label="일간 보기"
            >
              <CalendarDays size={20} />
            </button>
            <button
              onClick={() => setViewMode('MONTHLY')}
              className={`p-2 rounded-lg ${
                viewMode === 'MONTHLY'
                  ? 'bg-[#0cc0df] text-white'
                  : 'bg-gray-100 text-gray-600'
              }`}
              aria-label="월간 보기"
            >
              <CalendarIcon size={20} />
            </button>
          </div>
        </div>
      </div>

      {/* 콘텐츠 영역 */}
      <div className={viewMode === 'DAILY' ? 'px-4 py-6' : ''}>
        {viewMode === 'DAILY' && (
          <div className="space-y-4">
            {allDates.map((date) => {
              const plan = store.getPlan(date);
              const items = plan?.items || [];
              const isEditable = isDateEditable(date);
              const isPast = isPastDate(date);
              const dateObj = parseDate(date);
              const dayOfWeekIndex = getDayOfWeek(dateObj);
              const completionRate = getCompletionRate(items);

              return (
                <div
                  key={date}
                  id={`daily-${date}`}
                  className={`bg-white rounded-2xl shadow-sm border border-gray-100 p-4 ${
                    isPast ? 'opacity-60' : ''
                  }`}
                >
                  {/* 날짜 헤더 */}
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <div className="text-2xl font-bold text-[#0cc0df]">
                        {date === systemDate ? 'TODAY' : formatMonthDay(dateObj)}
                      </div>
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

                  {/* 체크리스트 */}
                  {items.length === 0 && !isEditable ? (
                    <>
                      <p className="text-gray-400 text-sm text-center py-4">비어있음</p>
                      {/* 일간 달성률 */}
                      <div className="mt-4">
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
                    </>
                  ) : (
                    <>
                      <ChecklistEditor
                        items={items}
                        isEditable={isEditable}
                        onAddItem={(section) => store.addItem(date, section)}
                        onUpdateItem={(itemId, updates) => {
                          if (updates.text !== undefined) {
                            store.updateItemText(date, itemId, updates.text);
                          }
                          if (updates.checked !== undefined) {
                            store.toggleItemChecked(date, itemId);
                          }
                        }}
                        onDeleteItem={(itemId) => store.removeItem(date, itemId)}
                      />
                      
                      {/* 일간 달성률 */}
                      <div className="mt-4">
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
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {viewMode === 'MONTHLY' && (
          <MonthlyView
            selectedYear={selectedYear}
            viewMode={viewMode}
            anchorMonth={anchorMonth}
            onDateClick={(date) => {
              clickedDateRef.current = date; // 클릭한 날짜 저장
              setViewMode('DAILY');
              // useEffect에서 스크롤 처리
            }}
          />
        )}
      </div>
    </div>
  );
}

