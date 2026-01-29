import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { getSystemDate, getYear } from '../lib/dateUtils';
import { loadAnnualGoals, loadGoalSettings } from '../lib/goalStorage';
import { getYearFromYYYYMMDD } from '../lib/goalDateUtils';
import type { AnnualGoalsByYear } from '../types/goals';

const deadlineLabel: Record<string, string> = {
  MONTH_END: '매달 말',
  MIN_N_PER_MONTH_OR_WEEK: '월/주 최소 ㅇ회',
  YEAR_END: '연말까지',
};

export default function AnnualGoalBox() {
  const [isExpanded, setIsExpanded] = useState(false);
  const systemDate = getSystemDate();
  const fallbackYear = getYear(systemDate);

  const settings = loadGoalSettings();
  const effectiveYear = settings ? getYearFromYYYYMMDD(settings.effectiveBaseDate) : fallbackYear;
  const year = effectiveYear;

  const annualGoals: AnnualGoalsByYear = loadAnnualGoals();
  const goals = annualGoals[String(year)]?.goals ?? null;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
      <div className={`flex items-center justify-between ${isExpanded ? 'p-4' : 'py-2 px-3'}`}>
        <h2 className="text-3xl font-bold gradient-text">{year}</h2>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-gray-400 hover:text-gray-600"
          aria-label={isExpanded ? '접기' : '펼치기'}
        >
          {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </button>
      </div>

      {isExpanded && (
        <div className="px-3 pb-3">
          {goals ? (
            <ul className="space-y-2">
              {goals.map((goal, index) => (
                <li key={goal.id} className="text-gray-700">
                  {index + 1}. [{deadlineLabel[goal.deadline] ?? goal.deadline}] {goal.text}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-400 text-sm">어떤 걸 이뤄볼까요?</p>
          )}
        </div>
      )}
    </div>
  );
}

