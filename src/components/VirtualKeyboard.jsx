import React from 'react';
import { Delete, CornerDownLeft, Space } from 'lucide-react';
import { useKiosk } from '../context/KioskContext';

export const VirtualKeyboard = ({ onKeyPress, onBackspace, onClose, isOpen }) => {
  const { triggerSound } = useKiosk();

  if (!isOpen) return null;

  const rows = [
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '@'],
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', '.'],
    ['Z', 'X', 'C', 'V', 'B', 'N', 'M', '_', '+']
  ];

  const handleKeyClick = (key) => {
    triggerSound('click');
    onKeyPress(key);
  };

  const handleBackspace = () => {
    triggerSound('click');
    onBackspace();
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-slate-950/95 border-t border-slate-800 p-4 shadow-2xl backdrop-blur-xl animate-in slide-in-from-bottom duration-300">
      <div className="max-w-4xl mx-auto space-y-2">
        <div className="flex items-center justify-between pb-1">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Touch Kiosk Virtual Keyboard
          </span>
          <button
            onClick={() => {
              triggerSound('click');
              onClose();
            }}
            className="text-xs text-blue-400 hover:text-white font-bold px-3 py-1 bg-slate-900 border border-slate-700 rounded-lg"
          >
            Hide Keyboard ✕
          </button>
        </div>

        {rows.map((row, rowIndex) => (
          <div key={rowIndex} className="flex justify-center gap-1.5">
            {row.map((char) => (
              <button
                key={char}
                onClick={() => handleKeyClick(char)}
                className="h-12 min-w-[36px] sm:min-w-[48px] px-2 rounded-xl bg-slate-800 hover:bg-blue-600 text-white font-bold text-sm shadow-md border border-slate-700/80 active:scale-95 transition-all flex items-center justify-center"
              >
                {char}
              </button>
            ))}
          </div>
        ))}

        {/* Space, Backspace & Done */}
        <div className="flex justify-center gap-2 pt-1">
          <button
            onClick={() => handleKeyClick(' ')}
            className="h-12 flex-1 max-w-sm rounded-xl bg-slate-800 hover:bg-blue-600 text-white font-bold text-sm shadow-md border border-slate-700 flex items-center justify-center gap-2 active:scale-95 transition-all"
          >
            <Space className="w-5 h-5" />
            <span>SPACE</span>
          </button>

          <button
            onClick={handleBackspace}
            className="h-12 px-6 rounded-xl bg-rose-600/80 hover:bg-rose-500 text-white font-bold text-sm shadow-md flex items-center justify-center gap-1 active:scale-95 transition-all"
          >
            <Delete className="w-5 h-5" />
            <span>DELETE</span>
          </button>

          <button
            onClick={() => {
              triggerSound('click');
              onClose();
            }}
            className="h-12 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-md flex items-center justify-center gap-1 active:scale-95 transition-all"
          >
            <CornerDownLeft className="w-5 h-5" />
            <span>DONE</span>
          </button>
        </div>
      </div>
    </div>
  );
};
