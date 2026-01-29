import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSystemDateString, parseDate, addDays, formatDate } from '../lib/dateUtils';
import { getWeekKey, mondayOfWeek } from '../lib/goalDateUtils';
import { loadWeeklyPromptState, updateDismissedDate, updateCompletedWeekKey } from '../lib/weeklyPromptStorage';
import { loadGoalSettings } from '../lib/goalStorage';

interface WeeklyReviewPromptProps {
  onClose: () => void;
}

export default function WeeklyReviewPrompt({ onClose }: WeeklyReviewPromptProps) {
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

      // Get current system date and weekKey
      const systemDate = getSystemDateString();
      const systemDateObj = parseDate(systemDate);
      const currentWeekKey = getWeekKey(systemDateObj);

      // Calculate previous weekKey (last week that ended)
      const currentMonday = mondayOfWeek(systemDateObj);
      const previousMonday = addDays(currentMonday, -7);
      const previousWeekKey = formatDate(previousMonday);

      // Load prompt state
      const promptState = loadWeeklyPromptState();

      // Check if already completed for this week
      if (promptState?.completedWeekKey === previousWeekKey) {
        return false; // Already completed for last week
      }

      // Check if dismissed for today
      if (promptState?.dismissedDate === systemDate) {
        return false; // Dismissed for today
      }

      // Eligible from Monday to Sunday to review the previous week
      // (The popup is eligible starting Monday 00:00)
      return true;
    };

    if (checkEligibility()) {
      // Use requestAnimationFrame to ensure DOM is ready before showing
      requestAnimationFrame(() => {
        setIsOpen(true);
      });
    }
  }, []);

  const handleDismiss = () => {
    const systemDate = getSystemDateString();
    updateDismissedDate(systemDate);
    setIsOpen(false);
    onClose();
  };

  const handleSettle = () => {
    const systemDate = getSystemDateString();
    const systemDateObj = parseDate(systemDate);
    const currentMonday = mondayOfWeek(systemDateObj);
    const previousMonday = addDays(currentMonday, -7);
    const previousWeekKey = formatDate(previousMonday);

    // Do NOT save completedWeekKey here - it will be saved when user actually completes the settlement
    // Just close popup and navigate
    setIsOpen(false);
    onClose();

    // Navigate to weekly settlement with previous weekKey
    navigate('/review/weekly', { state: { anchorWeekKey: previousWeekKey } });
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
              이번 한 주도 수고했어요!
              <br />
              마음만큼 하지 못했어도 괜찮아요.
              <br />
              더 나은 이번 주를 위해 지난 주를 리뷰해 볼까요?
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

