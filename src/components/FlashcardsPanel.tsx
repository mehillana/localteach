import { FormEvent, useState } from 'react';
import { motion } from 'motion/react';
import { Plus, RotateCw, Trash2 } from 'lucide-react';
import { FlashcardItem, Language } from '../types/classroom';
import { t } from '../i18n/translations';

interface FlashcardsPanelProps {
  lang: Language;
  flashcards: FlashcardItem[];
  isOrganizer: boolean;
  onAddFlashcard: (front: string, back: string) => void;
  onDeleteFlashcard: (id: string) => void;
}

export function FlashcardsPanel({
  lang,
  flashcards,
  isOrganizer,
  onAddFlashcard,
  onDeleteFlashcard,
}: FlashcardsPanelProps) {
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});

  function handleAdd(e: FormEvent) {
    e.preventDefault();
    if (!front.trim() || !back.trim()) return;
    onAddFlashcard(front.trim(), back.trim());
    setFront('');
    setBack('');
  }

  function toggleFlip(id: string) {
    setFlippedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-3xl p-6">
        <h2 className="text-lg font-semibold text-white">{t(lang, 'flashcardsTitle')}</h2>
        <p className="mt-1 text-xs text-white/75">{t(lang, 'flashcardsDesc')}</p>

        {isOrganizer && (
          <form onSubmit={handleAdd} className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-12">
            <input
              type="text"
              value={front}
              onChange={(e) => setFront(e.target.value)}
              placeholder={t(lang, 'frontPlaceholder')}
              className="glass-input rounded-xl px-3.5 py-2.5 text-sm md:col-span-5"
            />
            <input
              type="text"
              value={back}
              onChange={(e) => setBack(e.target.value)}
              placeholder={t(lang, 'backPlaceholder')}
              className="glass-input rounded-xl px-3.5 py-2.5 text-sm md:col-span-5"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-white/90 md:col-span-2 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>{t(lang, 'addFlashcardBtn')}</span>
            </button>
          </form>
        )}
      </div>

      {flashcards.length === 0 ? (
        <div className="glass-panel rounded-3xl p-10 text-center text-sm text-white/70">
          {t(lang, 'noFlashcardsYet')}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {flashcards.map((card) => {
            const flipped = Boolean(flippedIds[card.id]);
            return (
              <motion.div
                key={card.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-panel relative flex min-h-[175px] flex-col justify-between rounded-3xl p-5"
              >
                <button
                  type="button"
                  onClick={() => toggleFlip(card.id)}
                  className="flex flex-1 flex-col justify-between text-left cursor-pointer"
                >
                  <div className="flex items-center justify-between text-[11px] font-medium text-white/60">
                    <span>
                      {flipped
                        ? lang === 'ca'
                          ? 'Resposta'
                          : 'Answer'
                        : lang === 'ca'
                        ? 'Concepte'
                        : 'Concept'}
                    </span>
                    <RotateCw className="h-3.5 w-3.5 text-white/70" aria-hidden="true" />
                  </div>

                  <p className="my-4 text-base font-semibold leading-snug text-white">
                    {flipped ? card.back : card.front}
                  </p>

                  <span className="text-[11px] text-white/55">{t(lang, 'flipCardHint')}</span>
                </button>

                {isOrganizer && (
                  <button
                    type="button"
                    onClick={() => onDeleteFlashcard(card.id)}
                    aria-label={`${t(lang, 'delete')} ${card.front}`}
                    className="absolute bottom-4 right-4 rounded-lg border border-white/15 bg-white/8 p-1.5 text-white/65 hover:bg-red-500/25 hover:text-white cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
