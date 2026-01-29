import { useState, useEffect, useCallback } from 'react';
import { getDailyPlans, setDailyPlans, getDailyMeta, setDailyMeta, StoredDailyPlans } from '../lib/storage';
import { getSystemDateString, parseDate, formatDate, addDays } from '../lib/dateUtils';
import type { DailyPlansByDate, DailyPlan, DailyItem, DailyMeta } from '../types';

function uuid(): string {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function nowIso(): string {
  return new Date().toISOString();
}

export type DailyStore = {
  dailyPlans: DailyPlansByDate;

  getPlan(date: string): DailyPlan | null;
  upsertPlan(date: string, updater: (prev: DailyPlan | null) => DailyPlan): void;

  addItem(date: string, section?: "BEFORE_DINNER" | "AFTER_DINNER"): void;
  updateItemText(date: string, itemId: string, text: string): void;
  toggleItemChecked(date: string, itemId: string): void;
  removeItem(date: string, itemId: string): void;

  canFinalize(date: string): boolean;
  finalizeDay(date: string): void;

  runDayRolloverIfNeeded(systemDate: string): void;
};

export const useDailyStore = (): DailyStore => {
  const [dailyPlans, setDailyPlansState] = useState<DailyPlansByDate>(() => {
    const stored = getDailyPlans();
    // 기존 형식 변환 (점진적 마이그레이션)
    const converted: DailyPlansByDate = {};
    for (const [date, plan] of Object.entries(stored)) {
      converted[date] = {
        date,
        items: (plan.items || []).map(item => {
          // 섹션 정보 변환: 기존 형식('before'/'after') 또는 새 형식('BEFORE_DINNER'/'AFTER_DINNER')
          let section: "BEFORE_DINNER" | "AFTER_DINNER" | undefined;
          if (item.section === 'before' || item.section === 'BEFORE_DINNER') {
            section = 'BEFORE_DINNER';
          } else if (item.section === 'after' || item.section === 'AFTER_DINNER') {
            section = 'AFTER_DINNER';
          } else {
            section = undefined;
          }
          
          return {
            id: item.id,
            text: item.text,
            checked: item.checked,
            section,
          };
        }),
        finalizedAt: plan.finalizedAt,
        updatedAt: plan.updatedAt || nowIso(),
      };
    }
    return converted;
  });

  // localStorage 동기화 (섹션 정보 포함)
  useEffect(() => {
    const stored: StoredDailyPlans = {};
    for (const [date, plan] of Object.entries(dailyPlans)) {
      stored[date] = {
        items: plan.items.map(item => ({
          id: item.id,
          text: item.text,
          checked: item.checked,
          section: item.section, // 섹션 정보 명시적으로 저장
        })),
        finalizedAt: plan.finalizedAt,
        updatedAt: plan.updatedAt,
      };
    }
    setDailyPlans(stored);
  }, [dailyPlans]);

  const runDayRolloverIfNeeded = useCallback((systemDate: string): void => {
    const meta = getDailyMeta();
    const lastSeen = meta?.lastSeenSystemDate;

    if (!lastSeen || lastSeen < systemDate) {
      // 날짜가 변경되었음
      const yesterday = formatDate(addDays(parseDate(systemDate), -1));
      
      // 어제 날짜의 plan이 있으면 그대로 유지 (자동 보존)
      // finalizedAt은 생성하지 않음
      
      // lastSeenSystemDate 업데이트
      setDailyMeta({
        lastSeenSystemDate: systemDate,
      });
    }
  }, []);

  // 날짜 변경 시 자동 저장
  useEffect(() => {
    const systemDate = getSystemDateString();
    runDayRolloverIfNeeded(systemDate);
  }, [runDayRolloverIfNeeded]);

  const getPlan = useCallback((date: string): DailyPlan | null => {
    return dailyPlans[date] || null;
  }, [dailyPlans]);

  const upsertPlan = useCallback((date: string, updater: (prev: DailyPlan | null) => DailyPlan): void => {
    setDailyPlansState(prev => {
      const current = prev[date] || null;
      const updated = updater(current);
      return {
        ...prev,
        [date]: updated,
      };
    });
  }, []);

  const addItem = useCallback((date: string, section: "BEFORE_DINNER" | "AFTER_DINNER" = "AFTER_DINNER"): void => {
    upsertPlan(date, (prev) => {
      const items = prev?.items || [];
      if (items.length >= 10) return prev!;

      const newItem: DailyItem = {
        id: uuid(),
        text: '',
        checked: false,
        section,
      };

      const beforeItems = items.filter(item => item.section === 'BEFORE_DINNER');
      const afterItems = items.filter(item => item.section === 'AFTER_DINNER' || !item.section);

      const newItems = section === 'BEFORE_DINNER'
        ? [...beforeItems, newItem, ...afterItems]
        : [...beforeItems, ...afterItems, newItem];

      return {
        date,
        items: newItems,
        finalizedAt: prev?.finalizedAt,
        updatedAt: nowIso(),
      };
    });
  }, [upsertPlan]);

  const updateItemText = useCallback((date: string, itemId: string, text: string): void => {
    upsertPlan(date, (prev) => {
      if (!prev) return prev!;
      return {
        ...prev,
        items: prev.items.map(item =>
          item.id === itemId ? { ...item, text } : item
        ),
        updatedAt: nowIso(),
      };
    });
  }, [upsertPlan]);

  const toggleItemChecked = useCallback((date: string, itemId: string): void => {
    upsertPlan(date, (prev) => {
      if (!prev) return prev!;
      return {
        ...prev,
        items: prev.items.map(item =>
          item.id === itemId ? { ...item, checked: !item.checked } : item
        ),
        updatedAt: nowIso(),
      };
    });
  }, [upsertPlan]);

  const removeItem = useCallback((date: string, itemId: string): void => {
    upsertPlan(date, (prev) => {
      if (!prev) return prev!;
      return {
        ...prev,
        items: prev.items.filter(item => item.id !== itemId),
        updatedAt: nowIso(),
      };
    });
  }, [upsertPlan]);

  const canFinalize = useCallback((date: string): boolean => {
    const plan = getPlan(date);
    if (!plan) return false;
    
    const items = plan.items || [];
    if (items.length < 1) return false;
    
    // 텍스트가 비어있지 않은 항목이 최소 1개 이상
    return items.some(item => item.text.trim().length > 0);
  }, [getPlan]);

  const finalizeDay = useCallback((date: string): void => {
    upsertPlan(date, (prev) => {
      if (!prev) return prev!;
      return {
        ...prev,
        finalizedAt: nowIso(),
        updatedAt: nowIso(),
      };
    });
  }, [upsertPlan]);

  return {
    dailyPlans,
    getPlan,
    upsertPlan,
    addItem,
    updateItemText,
    toggleItemChecked,
    removeItem,
    canFinalize,
    finalizeDay,
    runDayRolloverIfNeeded,
  };
};

