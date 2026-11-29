import { Volume2, Square } from 'lucide-react';
import { useLearningProgress } from '../context/LearningContext';

interface SpeakButtonProps {
  text: string;
  itemId: string;
  label?: string;
  compact?: boolean;
}

export function SpeakButton({ text, itemId, label = 'Nghe phát âm', compact = false }: SpeakButtonProps) {
  const { speech } = useLearningProgress();
  const isSpeaking = speech.activeId === itemId;

  if (!speech.isSupported) {
    return (
      <span className="text-xs text-slate-400">Trình duyệt chưa hỗ trợ phát âm</span>
    );
  }

  return (
    <button
      type="button"
      onClick={() => speech.speak(text, itemId)}
      title={isSpeaking ? 'Dừng phát âm' : 'Nghe phát âm tiếng Anh'}
      aria-label={isSpeaking ? 'Dừng phát âm' : `Phát âm: ${text}`}
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 ${
        compact ? 'px-2.5 py-1.5 text-xs font-medium' : 'px-3.5 py-2 text-xs font-medium'
      } ${
        isSpeaking
          ? 'border-teal-600 bg-teal-50 text-teal-700'
          : 'border-slate-200 bg-white text-slate-700 hover:border-teal-600 hover:text-teal-700'
      }`}
    >
      {isSpeaking ? <Square className="h-3.5 w-3.5 fill-current" /> : <Volume2 className="h-3.5 w-3.5" />}
      <span>{isSpeaking ? 'Đang đọc' : label}</span>
    </button>
  );
}

export function SpeechToolbar() {
  const { speech } = useLearningProgress();

  if (!speech.isSupported) return null;

  return (
    <div className="flex items-center gap-2 text-xs">
      <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5">
        <button
          type="button"
          onClick={() => speech.setAccent('en-US')}
          className={`px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap shrink-0 ${
            speech.accent === 'en-US'
              ? 'bg-white text-navy-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          US
        </button>
        <button
          type="button"
          onClick={() => speech.setAccent('en-GB')}
          className={`px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap shrink-0 ${
            speech.accent === 'en-GB'
              ? 'bg-white text-navy-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          UK
        </button>
      </div>

      <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5">
        <button
          type="button"
          onClick={() => speech.setRate(0.8)}
          className={`px-2 py-1 rounded-md font-mono tabular-nums font-medium transition-colors whitespace-nowrap shrink-0 ${
            speech.rate === 0.8
              ? 'bg-white text-navy-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          0.8x
        </button>
        <button
          type="button"
          onClick={() => speech.setRate(1)}
          className={`px-2 py-1 rounded-md font-mono tabular-nums font-medium transition-colors whitespace-nowrap shrink-0 ${
            speech.rate === 1
              ? 'bg-white text-navy-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          1.0x
        </button>
      </div>
    </div>
  );
}
