import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import GoalProcessIndicator from '../../components/GoalProcessIndicator';
import { loadGoalSettings, loadAnnualGoals, saveAnnualGoals } from '../../lib/goalStorage';
import { getSystemDateYYYYMMDD, getYearFromYYYYMMDD } from '../../lib/goalDateUtils';
import type { AnnualDeadline, AnnualGoalItem, AnnualGoalsByYear, GoalSettings } from '../../types/goals';

const DEADLINE_OPTIONS: Array<{ value: AnnualDeadline; label: string }> = [
  { value: 'MONTH_END', label: '매달 말' },
  { value: 'MIN_N_PER_MONTH_OR_WEEK', label: '주 최소 2회' },
  { value: 'YEAR_END', label: '연말까지' },
];

function nowIso() {
  return new Date().toISOString();
}

function uuid() {
  // MVP: 충분한 고유성 (crypto 미지원 환경 대비)
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function ensureSettings(): GoalSettings {
  const existing = loadGoalSettings();
  if (existing) return existing;

  const fallback: GoalSettings = {
    goalMode: 'THIS_YEAR',
    effectiveBaseDate: getSystemDateYYYYMMDD(),
    updatedAt: nowIso(),
  };
  return fallback;
}

export default function YearlyGoalsPage() {
  const navigate = useNavigate();
  const settings = ensureSettings();
  const year = getYearFromYYYYMMDD(settings.effectiveBaseDate);

  // 저장된 연간 목표 불러오기
  const annualGoals = loadAnnualGoals();
  const existingYearly = annualGoals[String(year)];

  const [g1Deadline, setG1Deadline] = useState<AnnualDeadline | ''>(
    existingYearly?.goals[0]?.deadline || ''
  );
  const [g1Text, setG1Text] = useState(existingYearly?.goals[0]?.text || '');
  const [g2Deadline, setG2Deadline] = useState<AnnualDeadline | ''>(
    existingYearly?.goals[1]?.deadline || ''
  );
  const [g2Text, setG2Text] = useState(existingYearly?.goals[1]?.text || '');

  const canNext = useMemo(() => {
    return (
      g1Deadline !== '' &&
      g2Deadline !== '' &&
      g1Text.trim().length > 0 &&
      g2Text.trim().length > 0
    );
  }, [g1Deadline, g2Deadline, g1Text, g2Text]);

  const handleNext = () => {
    if (!canNext) return;

    // 기존 id 유지 (수정 시) 또는 새 id 생성 (처음 작성 시)
    const item1: AnnualGoalItem = {
      id: existingYearly?.goals[0]?.id || uuid(),
      deadline: g1Deadline as AnnualDeadline,
      text: g1Text.trim(),
    };
    const item2: AnnualGoalItem = {
      id: existingYearly?.goals[1]?.id || uuid(),
      deadline: g2Deadline as AnnualDeadline,
      text: g2Text.trim(),
    };

    const all: AnnualGoalsByYear = loadAnnualGoals();
    all[String(year)] = {
      year,
      goals: [item1, item2],
      updatedAt: nowIso(),
    };
    saveAnnualGoals(all);
    navigate('/goals/monthly');
  };

  return (
    <div className="bg-gray-50 min-h-full">
      <GoalProcessIndicator />

      <div className="px-4 py-6 pb-24">
        <div className="max-w-md mx-auto space-y-4">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
            <div className="text-4xl font-bold gradient-text text-center">{year}</div>
          </div>

          <GoalCard
            title="Goal 1"
            deadline={g1Deadline}
            text={g1Text}
            onDeadlineChange={setG1Deadline}
            onTextChange={setG1Text}
          />
          <GoalCard
            title="Goal 2"
            deadline={g2Deadline}
            text={g2Text}
            onDeadlineChange={setG2Deadline}
            onTextChange={setG2Text}
          />

          <div className="px-1 text-xs text-gray-600">
            <div className="text-sm font-bold text-gray-800 mb-1">TIP</div>
            <div className="whitespace-pre-line">
              연간 목표는 과하지 않고 구체적일 수록 좋아요.
              {'\n'}
              할 수 있다는 자신감이 생기는 목표를 짜보세요!
              {'\n\n'}
              [연말까지] 뼈말라되기 <span className="font-bold text-red-600">X</span> [매달 말] 최소 1키로 감량 <span className="font-bold text-green-600">O</span>
              {'\n'}
              [주 2회] 유튜브 영상 올리기<span className="font-bold text-red-600">X</span> [연말까지] 작게라도 유튜브 팬덤 만들기 <span className="font-bold text-green-600">O</span>
              {'\n'}
              [연말까지] 어플 개발 <span className="font-bold text-red-600">X</span> [매달 말] 기능 1개짜리 배포하기 <span className="font-bold text-green-600">O</span>
            </div>
          </div>

          <div className="pt-2">
            <button
              onClick={handleNext}
              disabled={!canNext}
              className={`w-full py-4 rounded-xl font-bold ${
                canNext
                  ? 'gradient-button text-white shadow-md hover:shadow-lg'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }`}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function GoalCard(props: {
  title: string;
  deadline: AnnualDeadline | '';
  text: string;
  onDeadlineChange: (v: AnnualDeadline | '') => void;
  onTextChange: (v: string) => void;
}) {
  const { title, deadline, text, onDeadlineChange, onTextChange } = props;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 space-y-3">
      <div className="text-sm font-bold text-gray-600">{title}</div>
      <div className="flex flex-col gap-3">
        <select
          value={deadline}
          onChange={(e) => onDeadlineChange((e.target.value || '') as AnnualDeadline | '')}
          className="w-full rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-didit-teal"
        >
          <option value="">기한 선택</option>
          {DEADLINE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <textarea
          value={text}
          onChange={(e) => onTextChange(e.target.value)}
          rows={3}
          className="w-full rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-didit-teal"
          placeholder="목표를 입력하세요"
        />
      </div>
    </div>
  );
}


