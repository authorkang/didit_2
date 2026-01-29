import type { AnnualGoalsByYear } from '../../types/goals';
import type { AnnualDeadline } from '../../types/goals';

interface AnnualGoalsHeaderProps {
  annualData: AnnualGoalsByYear[string] | undefined;
}

const DEADLINE_LABELS: Record<AnnualDeadline, string> = {
  MONTH_END: '매달 말',
  MIN_N_PER_MONTH_OR_WEEK: '주 최소 2회',
  YEAR_END: '연말까지',
};

export default function AnnualGoalsHeader({ annualData }: AnnualGoalsHeaderProps) {
  if (!annualData || !annualData.goals || annualData.goals.length === 0) {
    return (
      <p className="text-gray-400 text-sm text-center">연간 목표가 아직 없어요.</p>
    );
  }

  return (
    <div className="flex flex-col text-center" style={{ gap: '0px' }}>
      {annualData.goals.map((goal, index) => (
        <div key={goal.id} className="font-extrabold text-gray-500" style={{ fontSize: '1.1025rem' }}>
          [{DEADLINE_LABELS[goal.deadline]}] {goal.text}
        </div>
      ))}
    </div>
  );
}

