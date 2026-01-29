import { X } from 'lucide-react';
import type { DailyItem } from '../types';

interface ChecklistEditorProps {
  items: DailyItem[];
  isEditable: boolean;
  onAddItem: (section: "BEFORE_DINNER" | "AFTER_DINNER") => void;
  onUpdateItem: (itemId: string, updates: Partial<DailyItem>) => void;
  onDeleteItem: (itemId: string) => void;
}

export default function ChecklistEditor({
  items,
  isEditable,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
}: ChecklistEditorProps) {
  const beforeDinnerItems = items.filter(item => item.section === 'BEFORE_DINNER');
  const afterDinnerItems = items.filter(item => item.section === 'AFTER_DINNER' || !item.section);

  return (
    <div className="space-y-2 border border-gray-200 rounded-lg p-3">
      {/* 저녁 전 할 일 */}
      <div className="space-y-2">
        {beforeDinnerItems.map((item) => (
          <div key={item.id} className="flex items-center gap-2 group">
            <input
              type="checkbox"
              checked={item.checked}
              onChange={(e) => onUpdateItem(item.id, { checked: e.target.checked })}
              disabled={!isEditable}
              className="w-5 h-5 rounded border-gray-300 bg-white accent-[#0cc0df] focus:ring-[#0cc0df] disabled:opacity-50"
            />
            <input
              type="text"
              value={item.text}
              onChange={(e) => onUpdateItem(item.id, { text: e.target.value })}
              disabled={!isEditable}
              className={`flex-1 px-2 py-1 border-none outline-none bg-transparent ${
                item.checked ? 'line-through text-gray-400' : 'text-gray-700'
              } ${!isEditable ? 'cursor-default' : ''}`}
              placeholder="할 일을 입력하세요"
            />
            {isEditable && (
              <button
                onClick={() => onDeleteItem(item.id)}
                className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-gray-600 transition-opacity"
                aria-label="삭제"
              >
                <X size={16} />
              </button>
            )}
          </div>
        ))}

        {isEditable && items.length < 10 && (
          <button
            onClick={() => onAddItem('BEFORE_DINNER')}
            className="w-full text-left text-gray-400 text-sm py-2 hover:text-gray-600"
          >
            + 체크박스 추가
          </button>
        )}
      </div>

      {/* 저녁 먹고 구분선 - 항상 표시 */}
      <div className="relative my-3">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-200"></div>
        </div>
        <div className="relative flex justify-center">
          <span className="bg-white px-2 text-xs text-gray-400">저녁 먹고</span>
        </div>
      </div>

      {/* 저녁 후 할 일 */}
      <div className="space-y-2">
        {afterDinnerItems.map((item) => (
          <div key={item.id} className="flex items-center gap-2 group">
            <input
              type="checkbox"
              checked={item.checked}
              onChange={(e) => onUpdateItem(item.id, { checked: e.target.checked })}
              disabled={!isEditable}
              className="w-5 h-5 rounded border-gray-300 bg-white accent-[#0cc0df] focus:ring-[#0cc0df] disabled:opacity-50"
            />
            <input
              type="text"
              value={item.text}
              onChange={(e) => onUpdateItem(item.id, { text: e.target.value })}
              disabled={!isEditable}
              className={`flex-1 px-2 py-1 border-none outline-none bg-transparent ${
                item.checked ? 'line-through text-gray-400' : 'text-gray-700'
              } ${!isEditable ? 'cursor-default' : ''}`}
              placeholder="할 일을 입력하세요"
            />
            {isEditable && (
              <button
                onClick={() => onDeleteItem(item.id)}
                className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-gray-600 transition-opacity"
                aria-label="삭제"
              >
                <X size={16} />
              </button>
            )}
          </div>
        ))}

        {isEditable && items.length < 10 && (
          <button
            onClick={() => onAddItem('AFTER_DINNER')}
            className="w-full text-left text-gray-400 text-sm py-2 hover:text-gray-600"
          >
            + 체크박스 추가
          </button>
        )}
      </div>
    </div>
  );
}

