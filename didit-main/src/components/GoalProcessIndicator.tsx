import { useMemo } from 'react';
import { useLocation } from 'react-router-dom';

type Step = 'Yearly' | 'Monthly' | 'Weekly';

export default function GoalProcessIndicator() {
  const location = useLocation();

  const active: Step | null = useMemo(() => {
    if (location.pathname.startsWith('/goals/yearly')) return 'Yearly';
    if (location.pathname.startsWith('/goals/monthly')) return 'Monthly';
    if (location.pathname.startsWith('/goals/weekly')) return 'Weekly';
    return null;
  }, [location.pathname]);

  const stepClass = (step: Step) =>
    active === step ? 'text-gray-900 font-bold' : 'text-gray-300 font-semibold';

  if (!active) return null;

  return (
    <div className="sticky top-0 z-10 bg-gray-50/80 backdrop-blur px-4 py-3">
      <div className="max-w-md mx-auto">
        <div className="flex items-center justify-center gap-3 text-sm">
          <span className={stepClass('Yearly')}>Yearly</span>
          <span className="text-gray-300">-</span>
          <span className={stepClass('Monthly')}>Monthly</span>
          <span className="text-gray-300">-</span>
          <span className={stepClass('Weekly')}>Weekly</span>
        </div>
      </div>
    </div>
  );
}


