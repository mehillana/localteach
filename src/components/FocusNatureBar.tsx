import { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, Timer } from 'lucide-react';
import { Language } from '../types/classroom';
import { t } from '../i18n/translations';

interface FocusNatureBarProps {
  lang: Language;
  classId: string;
  noteContent: string;
  onUpdateNote: (classId: string, content: string) => void;
}

export function FocusNatureBar({
  lang,
  classId,
  noteContent,
  onUpdateNote,
}: FocusNatureBarProps) {
  const [mode, setMode] = useState<'focus' | 'break'>('focus');
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  function switchMode(nextMode: 'focus' | 'break') {
    setRunning(false);
    setMode(nextMode);
    setSecondsLeft(nextMode === 'focus' ? 25 * 60 : 5 * 60);
  }

  function resetTimer() {
    setRunning(false);
    setSecondsLeft(mode === 'focus' ? 25 * 60 : 5 * 60);
  }

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="space-y-4">
      {/* Pomodoro Focus Timer */}
      <div className="glass-surface rounded-2xl p-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-white">
          <Timer className="h-4 w-4 shrink-0 text-white/85" aria-hidden="true" />
          <span>{t(lang, 'focusTimerTitle')}</span>
        </div>

        <div className="mt-2.5 grid grid-cols-2 gap-1 rounded-xl border border-white/15 bg-white/8 p-1">
          <button
            type="button"
            onClick={() => switchMode('focus')}
            className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'focus' ? 'bg-white text-slate-950' : 'text-white/75 hover:text-white'
            }`}
          >
            {t(lang, 'focusModeLabel')}
          </button>
          <button
            type="button"
            onClick={() => switchMode('break')}
            className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'break' ? 'bg-white text-slate-950' : 'text-white/75 hover:text-white'
            }`}
          >
            {t(lang, 'breakModeLabel')}
          </button>
        </div>

        <div className="mt-3 flex items-center justify-between gap-3">
          <span className="font-mono text-2xl font-semibold text-white tabular-nums">
            {mm}:{ss}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-white/90 cursor-pointer"
            >
              {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{running ? t(lang, 'focusPause') : t(lang, 'focusStart')}</span>
            </button>
            <button
              type="button"
              onClick={resetTimer}
              aria-label={t(lang, 'focusReset')}
              className="rounded-xl border border-white/20 bg-white/10 p-1.5 text-white/85 hover:bg-white/20 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Personal Class Notes */}
      <div className="glass-surface rounded-2xl p-4">
        <label htmlFor={`notes-${classId}`} className="mb-2 block text-xs font-semibold text-white">
          {t(lang, 'classNotesTitle')}
        </label>
        <textarea
          id={`notes-${classId}`}
          rows={4}
          value={noteContent}
          onChange={(e) => onUpdateNote(classId, e.target.value)}
          placeholder={t(lang, 'classNotesPlaceholder')}
          className="glass-input w-full rounded-xl px-3 py-2 text-xs leading-relaxed"
        />
      </div>
    </div>
  );
}
