import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSystemDateString, parseDate, formatDate } from '../lib/dateUtils';
import { formatYearMonth } from '../lib/goalDateUtils';
import { loadMonthlyPromptState, updateMonthlyDismissedDate, updateCompletedMonthKey } from '../lib/monthlyPromptStorage';
import { loadGoalSettings } from '../lib/goalStorage';

interface MonthlyReviewPromptProps {
  onClose: () => void;
}

export default function MonthlyReviewPrompt({ onClose }: MonthlyReviewPromptProps) {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // Check eligibility on mount
    const checkEligibility = () => {
      // Check goal mode
      const settings = loadGoalSettings();
      if (!settings || settings.goalMode !== 'THIS_YEAR') {
        return false; // Only show in THIS_YEAR mode
      }

      // Get current system date
      const systemDate = getSystemDateString();
      const systemDateObj = parseDate(systemDate);
      
      // Check if we're in day 1..7 of the month
      const dayOfMonth = systemDateObj.getDate();
      if (dayOfMonth < 1 || dayOfMonth > 7) {
        return false; // Only eligible on days 1-7
      }

      // Calculate target month (previous month)
      const currentMonthKey = formatYearMonth(
        systemDateObj.getFullYear(),
        systemDateObj.getMonth() + 1
      );
      
      // Calculate previous month
      let prevYear = systemDateObj.getFullYear();
      let prevMonth = systemDateObj.getMonth(); // 0-based, so this is previous month
      if (prevMonth === 0) {
        prevMonth = 12;
        prevYear -= 1;
      }
      const targetMonthKey = formatYearMonth(prevYear, prevMonth);

      // Load prompt state
      const promptState = loadMonthlyPromptState();

      // Check if already completed for this month
      if (promptState?.completedMonthKey === targetMonthKey) {
        return false; // Already completed for previous month
      }

      // Check if dismissed for today
      if (promptState?.dismissedDate === systemDate) {
        return false; // Dismissed for today
      }

      return true;
    };

    if (checkEligibility()) {
      // Use requestAnimationFrame to ensure DOM is ready before showing
      requestAnimationFrame(() => {
        setIsOpen(true);
      });
    } else {
      onClose(); // Not eligible, notify parent
    }
  }, [onClose]);

  const handleDismiss = () => {
    const systemDate = getSystemDateString();
    updateMonthlyDismissedDate(systemDate);
    setIsOpen(false);
    onClose();
  };

  const handleSettle = () => {
    const systemDate = getSystemDateString();
    const systemDateObj = parseDate(systemDate);
    
    // Calculate target month (previous month)
    let prevYear = systemDateObj.getFullYear();
    let prevMonth = systemDateObj.getMonth(); // 0-based, so this is previous month
    if (prevMonth === 0) {
      prevMonth = 12;
      prevYear -= 1;
    }
    const targetMonthKey = formatYearMonth(prevYear, prevMonth);

    // Do NOT save completedMonthKey here - it will be saved when user actually completes the settlement
    // Just close popup and navigate
    setIsOpen(false);
    onClose();

    // Navigate to monthly settlement with target monthKey
    navigate('/review/monthly', { state: { monthKey: targetMonthKey } });
  };

  const handleBackdropClick = () => {
    handleDismiss(); // Treat backdrop click same as "다음에요"
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-30 z-40 transition-opacity duration-300"
        onClick={handleBackdropClick}
      />

      {/* Bottom Sheet */}
      <div
        className={`fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-3xl shadow-2xl transition-transform duration-300 ${
          isOpen ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        <div className="px-6 py-8 pb-8">
          {/* 3D Clapping Image Placeholder */}
          <div className="flex justify-center mb-6">
            <div className="w-24 h-24 bg-gradient-to-br from-[#0cc0df] to-[#ffde59] rounded-full flex items-center justify-center">
              <span className="text-4xl">👏</span>
            </div>
          </div>

          {/* Text */}
          <div className="text-center mb-8">
            <p className="text-gray-700 text-base leading-relaxed">
              대단해요! 이번 한 달도 수고했어요!
              <br />
              마음만큼 하지 못했어도 괜찮아요.
              <br />
              더 나은 이번 달을 위해 지난 달을 리뷰해 볼까요?
            </p>
          </div>

          {/* Buttons */}
          <div className="flex gap-3">
            <button
              onClick={handleDismiss}
              className="flex-1 py-3 rounded-lg font-medium bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
            >
              다음에요
            </button>
            <button
              onClick={handleSettle}
              className="flex-1 py-3 rounded-lg font-medium bg-[#ffde59] bg-opacity-80 text-gray-800 hover:bg-opacity-100 transition-colors"
            >
              결산하기
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

