import { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSystemDate } from '../../lib/dateUtils';
import {
  getNextYearJan1YYYYMMDD,
  getSystemDateYYYYMMDD,
  getYearFromYYYYMMDD,
} from '../../lib/goalDateUtils';
import { loadGoalSettings, saveGoalSettings } from '../../lib/goalStorage';
import type { GoalMode, GoalSettings } from '../../types/goals';

function nowIso() {
  return new Date().toISOString();
}

export default function GoalModePage() {
  const navigate = useNavigate();
  const systemDate = getSystemDate();
  const isDecember = systemDate.getMonth() === 11;

  // 자동 전환 로직: NEW_YEAR + 실제 새해 도래 시 THIS_YEAR로 전환
  useEffect(() => {
    const settings = loadGoalSettings();
    if (!settings) return;
    if (settings.goalMode !== 'NEW_YEAR') return;

    const systemYear = systemDate.getFullYear();
    const effectiveYear = getYearFromYYYYMMDD(settings.effectiveBaseDate);

    if (systemYear === effectiveYear) {
      const updated: GoalSettings = {
        goalMode: 'THIS_YEAR',
        effectiveBaseDate: getSystemDateYYYYMMDD(),
        updatedAt: nowIso(),
      };
      saveGoalSettings(updated);
    }
  }, [systemDate]);

  const helperText = useMemo(() => {
    if (isDecember) return '곧 새 해가 밝아요! 이제 신년 목표를 계획해 볼까요?';
    return '신년 목표 설정은 12월에만 가능해요!';
  }, [isDecember]);

  const handleSelect = (mode: GoalMode) => {
    const settings: GoalSettings = {
      goalMode: mode,
      effectiveBaseDate:
        mode === 'THIS_YEAR' ? getSystemDateYYYYMMDD() : getNextYearJan1YYYYMMDD(systemDate),
      updatedAt: nowIso(),
    };
    saveGoalSettings(settings);
    navigate('/goals/yearly');
  };

  return (
    <div className="px-4 py-10">
      <div className="max-w-md mx-auto">
        <div className="flex flex-col gap-4 items-stretch justify-center">
          <button
            onClick={() => handleSelect('THIS_YEAR')}
            className="w-full rounded-xl bg-white border border-gray-200 shadow-sm py-6 text-lg font-bold hover:bg-gray-50"
          >
            올해 목표
          </button>

          <button
            onClick={() => handleSelect('NEW_YEAR')}
            disabled={!isDecember}
            className={`w-full rounded-xl py-6 text-lg font-bold border shadow-sm ${
              isDecember
                ? 'bg-white border-gray-200 hover:bg-gray-50 text-gray-900'
                : 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed'
            }`}
          >
            신년 목표
          </button>

          <p className={`text-center text-sm ${isDecember ? 'text-gray-500' : 'text-gray-400'}`}>
            {helperText}
          </p>
        </div>
      </div>
    </div>
  );
}


