import { useNavigate } from 'react-router-dom';
import { Pencil } from 'lucide-react';
import GoalCreateButton from '../components/GoalCreateButton';
import AnnualGoalBox from '../components/AnnualGoalBox';
import MonthlyGoalBox from '../components/MonthlyGoalBox';
import TodayBox from '../components/TodayBox';
import HomePopupQueue from '../components/HomePopupQueue';

export default function Home() {
  const navigate = useNavigate();

  return (
    <>
      <div className="px-4 py-6 pb-24">
        {/* 목표 작성 버튼과 연간 목표 박스 */}
        <div className="flex items-start gap-4 mb-4">
          <div className="flex-1">
            <AnnualGoalBox />
          </div>
          <GoalCreateButton onClick={() => navigate('/goals')} />
        </div>

        {/* 2개 박스 */}
        <div className="space-y-4">
          <MonthlyGoalBox />
          <TodayBox />
        </div>
      </div>

      {/* Popup Queue (Weekly and Monthly prompts with priority) */}
      <HomePopupQueue />
    </>
  );
}

