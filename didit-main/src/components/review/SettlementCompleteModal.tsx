import { ThumbsUp } from 'lucide-react';

interface SettlementCompleteModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const DIDIT_BLUE = '#0cc0df';

export default function SettlementCompleteModal({ isOpen, onClose }: SettlementCompleteModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-sm w-full mx-4">
        {/* 3D Thumbs Up Icon */}
        <div className="flex justify-center mb-6">
          <div 
            className="relative"
            style={{
              transform: 'perspective(1000px) rotateY(-5deg) rotateX(5deg)',
              transformStyle: 'preserve-3d',
            }}
          >
            <ThumbsUp
              size={80}
              strokeWidth={2.5}
              fill={DIDIT_BLUE}
              style={{
                filter: 'drop-shadow(0 10px 20px rgba(12, 192, 223, 0.4)) drop-shadow(0 5px 10px rgba(0, 0, 0, 0.3))',
              }}
            />
          </div>
        </div>

        {/* Message */}
        <div className="text-center mb-6">
          <p className="text-gray-600 text-lg font-medium">
            대단해요!
            <br />
            결산을 완료했어요!
          </p>
        </div>

        {/* Confirm Button */}
        <button
          onClick={onClose}
          className="w-full py-3 rounded-lg font-medium bg-[#0cc0df] text-white hover:bg-[#0aa8c4] transition-colors"
        >
          확인
        </button>
      </div>
    </div>
  );
}

