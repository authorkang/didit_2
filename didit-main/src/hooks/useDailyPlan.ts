import { useState, useEffect } from 'react';
import { getDailyPlan, setDailyPlan } from '../lib/storage';
import type { DailyPlan, DailyPlanItem } from '../types';

export const useDailyPlan = (date: string) => {
  const [plan, setPlan] = useState<DailyPlan>(() => {
    const stored = getDailyPlan(date);
    return stored
      ? {
          items: stored.items,
          finalizedAt: stored.finalizedAt,
        }
      : { items: [] };
  });

  useEffect(() => {
    const stored = getDailyPlan(date);
    if (stored) {
      setPlan({
        items: stored.items,
        finalizedAt: stored.finalizedAt,
      });
    } else {
      setPlan({ items: [] });
    }
  }, [date]);

  const savePlan = (items: DailyPlanItem[], finalizedAt?: string) => {
    const newPlan: DailyPlan = {
      items,
      finalizedAt,
    };
    setPlan(newPlan);
    setDailyPlan(date, {
      items,
      finalizedAt,
    });
  };

  const addItem = (text: string = '', position: 'before' | 'after' = 'after') => {
    if (plan.items.length >= 10) return;
    
    const newItem: DailyPlanItem = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      text,
      checked: false,
      section: position,
    };
    
    let newItems: DailyPlanItem[];
    
    if (position === 'before') {
      // 저녁 전: 위 섹션에 추가
      // section이 'before'인 아이템들 뒤에 추가
      const beforeItems = plan.items.filter(item => item.section === 'before' || (!item.section && plan.items.indexOf(item) < Math.floor(plan.items.length / 2)));
      const afterItems = plan.items.filter(item => item.section === 'after' || (!item.section && plan.items.indexOf(item) >= Math.floor(plan.items.length / 2)));
      newItems = [...beforeItems, newItem, ...afterItems];
    } else {
      // 저녁 후: 아래 섹션에 추가
      // section이 'after'인 아이템들 뒤에 추가
      const beforeItems = plan.items.filter(item => item.section === 'before' || (!item.section && plan.items.indexOf(item) < Math.floor(plan.items.length / 2)));
      const afterItems = plan.items.filter(item => item.section === 'after' || (!item.section && plan.items.indexOf(item) >= Math.floor(plan.items.length / 2)));
      newItems = [...beforeItems, ...afterItems, newItem];
    }
    
    savePlan(newItems, plan.finalizedAt);
  };

  const updateItem = (id: string, updates: Partial<DailyPlanItem>) => {
    const newItems = plan.items.map((item) =>
      item.id === id ? { ...item, ...updates } : item
    );
    savePlan(newItems, plan.finalizedAt);
  };

  const deleteItem = (id: string) => {
    const newItems = plan.items.filter((item) => item.id !== id);
    savePlan(newItems, plan.finalizedAt);
  };

  const finalize = () => {
    savePlan(plan.items, new Date().toISOString());
  };

  const unfinalize = () => {
    savePlan(plan.items);
  };

  return {
    plan,
    addItem,
    updateItem,
    deleteItem,
    finalize,
    unfinalize,
  };
};

