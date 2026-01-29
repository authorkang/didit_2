import { useNavigate } from 'react-router-dom';
import { Calendar } from 'lucide-react';

export default function ReviewSelect() {
  const navigate = useNavigate();

  // 2x2 그리드: 위에 2개, 아래 2개
  // iconType: 'weekly' (파란 줄), 'monthly' (전체 파란색), 'none' (아이콘 없음)
  const topButtons = [
    { label: '주간 결산', path: '/review/weekly', iconType: 'weekly' as const },
    { label: '월간 결산', path: '/review/monthly', iconType: 'monthly' as const },
  ];
  
  const bottomButtons = [
    { label: '총 결산', path: '/review/total-settlement', iconType: 'total' as const },
    { label: '모아보기', path: '/review/total', iconType: 'allinone' as const },
  ];

  const renderButton = (btn: { label?: string; label1?: string; label2?: string; path: string; iconType: 'weekly' | 'monthly' | 'total' | 'allinone' | 'none' }) => (
    <button
      key={btn.path}
      onClick={() => navigate(btn.path)}
      className="relative w-36 h-36 sm:w-40 sm:h-40"
    >
      {/* Gradient border wrapper */}
      <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-[#0cc0df]/70 to-[#ffde59]/70 p-[6px]">
        <div className="w-full h-full rounded-[18px] bg-white flex flex-col items-center justify-center">
          {btn.iconType === 'weekly' && (
            <>
              <div className="relative mb-2">
                <Calendar size={48} className="text-gray-400" strokeWidth={1.5} />
                {/* 중간에 파란색 줄 (주간 표시) */}
                <div 
                  className="absolute left-[6px] right-[6px] h-[6px] bg-[#0cc0df]"
                  style={{ top: '55%' }}
                />
              </div>
              <span className="text-gray-400 font-bold text-base sm:text-lg text-center tracking-wide">
                {btn.label}
              </span>
            </>
          )}
          {btn.iconType === 'monthly' && (
            <>
              <div className="relative mb-2">
                <Calendar size={48} className="text-gray-400" strokeWidth={1.5} />
                {/* 달력 날짜 영역 전체 파란색 (월간 표시) */}
                <div 
                  className="absolute left-[6px] right-[6px] bg-[#0cc0df]"
                  style={{ top: '38%', bottom: '6px' }}
                />
              </div>
              <span className="text-gray-400 font-bold text-base sm:text-lg text-center tracking-wide">
                {btn.label}
              </span>
            </>
          )}
          {btn.iconType === 'total' && (
            <>
              <div className="relative mb-2">
                <Calendar size={48} className="text-gray-400" strokeWidth={1.5} />
                {/* 달력 안에 YEAR 텍스트 (총 결산 표시) */}
                <div 
                  className="absolute left-[6px] right-[6px] flex items-center justify-center"
                  style={{ top: '38%', bottom: '6px' }}
                >
                  <span className="text-[#0cc0df] font-bold text-[12px]">YEAR</span>
                </div>
              </div>
              <span className="text-gray-400 font-bold text-base sm:text-lg text-center tracking-wide">
                {btn.label}
              </span>
            </>
          )}
          {btn.iconType === 'allinone' && (
            <>
              <div className="flex flex-col items-center justify-center mb-2 h-[48px]">
                <span className="text-[#0cc0df]/70 font-black text-[18px] leading-tight">SEE</span>
                <span className="text-[#0cc0df]/70 font-black text-[18px] leading-tight">ALL</span>
              </div>
              <span className="text-gray-400 font-bold text-base sm:text-lg text-center tracking-wide">
                {btn.label}
              </span>
            </>
          )}
          {btn.iconType === 'none' && (
            <span className="text-gray-400 font-bold text-3xl sm:text-4xl text-center leading-tight tracking-wide">
              {btn.label1}<br />{btn.label2}
            </span>
          )}
        </div>
      </div>
    </button>
  );

  return (
    <div className="flex items-center justify-center h-full min-h-[calc(100vh-180px)] bg-gray-50">
      <div className="flex flex-col gap-5">
        {/* 상단 2개 버튼 */}
        <div className="flex gap-5">
          {topButtons.map(renderButton)}
        </div>
        {/* 하단 2개 버튼 */}
        <div className="flex gap-5">
          {bottomButtons.map(renderButton)}
        </div>
      </div>
    </div>
  );
}

