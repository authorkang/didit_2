import type { DailyItem } from '../types';

const DIDIT_YELLOW = '#ffde59';

export function getCompletionRate(items: DailyItem[]): {
  total: number;
  checked: number;
  percent: number; // 0..100 integer
  filledCells: number; // 0..20 integer
} {
  const total = items.length;
  const checked = items.filter((i) => i.checked).length;
  const percent = total === 0 ? 0 : Math.round((checked / total) * 100);
  const filledCells = Math.min(20, Math.max(0, Math.round(percent / 5)));

  return {
    total,
    checked,
    percent,
    filledCells,
  };
}

interface CompletionBarProps {
  percent: number;
  filledCells?: number;
  color?: 'yellow' | 'blue';
}

const DIDIT_BLUE = '#0cc0df';

export default function CompletionBar({ percent, filledCells, color = 'yellow' }: CompletionBarProps) {
  const fillColor = color === 'blue' ? DIDIT_BLUE : DIDIT_YELLOW;
  // Calculate filledCells from percent if not provided
  const cells = filledCells ?? Math.min(20, Math.max(0, Math.round(percent / 5)));
  
  return (
    <div className="w-full rounded-full overflow-hidden bg-gray-100 flex" style={{ height: '12px' }}>
      {Array.from({ length: 20 }).map((_, idx) => (
        <div
          key={idx}
          style={{
            backgroundColor: idx < cells ? fillColor : undefined,
            flex: 1,
          }}
          className={idx < cells ? '' : 'bg-gray-100'}
        />
      ))}
    </div>
  );
}

