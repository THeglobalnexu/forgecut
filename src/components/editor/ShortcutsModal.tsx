import React from 'react';
import { Keyboard, X } from 'lucide-react';

interface ShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ShortcutsModal: React.FC<ShortcutsModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const shortcuts = [
    { key: 'Space', desc: 'Play / Pause Video Preview' },
    { key: 'S', desc: 'Split Active Clip at Playhead' },
    { key: 'M', desc: 'Add Timeline Marker' },
    { key: 'Delete / Backspace', desc: 'Delete Selected Clip' },
    { key: 'Ctrl + Z', desc: 'Undo Last Action' },
    { key: 'Ctrl + Shift + Z', desc: 'Redo Action' },
    { key: 'Ctrl + C / Ctrl + V', desc: 'Copy / Paste Clip' },
    { key: 'Left / Right Arrow', desc: 'Step 1 Frame Back / Forward' },
    { key: 'Shift + Left / Right', desc: 'Jump 1 Second Back / Forward' },
  ];

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-50 select-none">
      <div className="bg-[#12141A] border border-white/15 rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white p-1 rounded-lg transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center">
            <Keyboard className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Keyboard Shortcuts</h3>
            <p className="text-xs text-gray-400">Boost your editing speed like a pro</p>
          </div>
        </div>

        <div className="space-y-2 text-xs">
          {shortcuts.map((item, idx) => (
            <div
              key={idx}
              className="bg-black/50 p-2.5 rounded-xl border border-white/5 flex items-center justify-between"
            >
              <span className="text-gray-300 font-medium">{item.desc}</span>
              <kbd className="bg-white/10 text-indigo-300 px-2 py-1 rounded font-mono font-bold text-[10px] border border-white/10">
                {item.key}
              </kbd>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
