import { useState, useEffect } from 'react';
import { getUiState, setUiState, StoredUiState } from '../lib/storage';
import { getSystemDateString, formatDate, parseDate, addDays } from '../lib/dateUtils';
import type { UiState } from '../types';

export const useUiState = () => {
  const [uiState, setState] = useState<UiState>(() => {
    const stored = getUiState();
    const systemDate = getSystemDateString();
    
    if (stored) {
      // 실제 날짜가 바뀌었는지 확인
      if (stored.previewTomorrow && stored.previewBaseDate && stored.previewBaseDate !== systemDate) {
        // 프리뷰 잠금 해제
        const newState = {
          viewDate: systemDate,
          previewTomorrow: false,
        };
        // localStorage도 즉시 업데이트
        setUiState({
          viewDate: systemDate,
          previewTomorrow: false,
        });
        return newState;
      }
      
      // viewDate가 systemDate보다 오래된 경우 (하루가 지난 경우) 업데이트
      const storedDate = parseDate(stored.viewDate);
      const currentDate = parseDate(systemDate);
      if (storedDate < currentDate && !stored.previewTomorrow) {
        const newState = {
          viewDate: systemDate,
          previewTomorrow: false,
        };
        // localStorage도 즉시 업데이트
        setUiState({
          viewDate: systemDate,
          previewTomorrow: false,
          previewBaseDate: stored.previewBaseDate,
        });
        return newState;
      }
      
      return {
        viewDate: stored.viewDate,
        previewTomorrow: stored.previewTomorrow,
        previewBaseDate: stored.previewBaseDate,
      };
    }
    
    return {
      viewDate: systemDate,
      previewTomorrow: false,
    };
  });

  // systemDate 변경 감지 (컴포넌트 마운트 시 및 주기적으로 체크)
  useEffect(() => {
    const checkDateChange = () => {
      const systemDate = getSystemDateString();
      
      // 프리뷰 상태에서 날짜가 바뀐 경우
      if (uiState.previewTomorrow && uiState.previewBaseDate && uiState.previewBaseDate !== systemDate) {
        const newState = {
          viewDate: systemDate,
          previewTomorrow: false,
        };
        setState(newState);
        // localStorage도 업데이트
        const stored: StoredUiState = {
          viewDate: systemDate,
          previewTomorrow: false,
        };
        setUiState(stored);
        return;
      }
      
      // viewDate가 systemDate보다 오래된 경우 (하루가 지난 경우) 업데이트
      const viewDateObj = parseDate(uiState.viewDate);
      const currentDateObj = parseDate(systemDate);
      if (viewDateObj < currentDateObj && !uiState.previewTomorrow) {
        const newState = {
          viewDate: systemDate,
          previewTomorrow: false,
        };
        setState(newState);
        // localStorage도 업데이트
        const stored: StoredUiState = {
          viewDate: systemDate,
          previewTomorrow: false,
          previewBaseDate: uiState.previewBaseDate,
        };
        setUiState(stored);
      }
    };

    // 즉시 체크
    checkDateChange();

    // 주기적으로 체크 (1분마다)
    const interval = setInterval(checkDateChange, 60000);

    return () => clearInterval(interval);
  }, [uiState.previewTomorrow, uiState.previewBaseDate, uiState.viewDate]);

  const updateUiState = (updates: Partial<UiState>) => {
    setState((prev) => {
      const newState = { ...prev, ...updates };
      const stored: StoredUiState = {
        viewDate: newState.viewDate,
        previewTomorrow: newState.previewTomorrow,
        previewBaseDate: newState.previewBaseDate,
      };
      setUiState(stored);
      return newState;
    });
  };

  const finalizeToday = () => {
    const systemDate = getSystemDateString();
    const tomorrow = formatDate(addDays(parseDate(systemDate), 1));
    
    updateUiState({
      previewTomorrow: true,
      previewBaseDate: systemDate,
      viewDate: tomorrow,
    });
  };

  const returnToToday = () => {
    if (!uiState.previewBaseDate) return;
    
    updateUiState({
      viewDate: uiState.previewBaseDate,
      previewTomorrow: false,
      previewBaseDate: undefined,
    });
  };

  return {
    uiState,
    updateUiState,
    finalizeToday,
    returnToToday,
  };
};

