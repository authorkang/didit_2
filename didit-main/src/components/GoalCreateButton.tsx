import { Pencil } from 'lucide-react';

interface GoalCreateButtonProps {
  onClick: () => void;
}

export default function GoalCreateButton({ onClick }: GoalCreateButtonProps) {
  return (
    <button
      onClick={onClick}
      className="w-12 h-12 rounded-xl gradient-button flex items-center justify-center shadow-md hover:shadow-lg transition-shadow"
      aria-label="목표 작성"
    >
      <Pencil size={20} className="text-white" strokeWidth={2.5} />
    </button>
  );
}

