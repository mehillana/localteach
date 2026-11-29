import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Classroom, ClassworkItem, Language } from '../types/classroom';
import { formatShortDate, t } from '../i18n/translations';

interface CalendarViewProps {
  lang: Language;
  classes: Classroom[];
  activeProfileId: string | null;
  onOpenItem: (classId: string, cwId: string) => void;
}

export function CalendarView({
  lang,
  classes,
  activeProfileId,
  onOpenItem,
}: CalendarViewProps) {
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstDayOffset = (new Date(year, month, 1).getDay() + 6) % 7; // Monday = 0
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthLabel = cursor.toLocaleDateString(lang === 'ca' ? 'ca-ES' : 'en-US', {
    month: 'long',
    year: 'numeric',
  });

  const dayNames =
    lang === 'ca'
      ? ['Dl', 'Dm', 'Dc', 'Dj', 'Dv', 'Ds', 'Dg']
      : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const allItems: { cls: Classroom; cw: ClassworkItem }[] = classes.flatMap((cls) =>
    cls.classwork.map((cw) => ({ cls, cw }))
  );

  function itemsForDay(day: number) {
    const mm = String(month + 1).padStart(2, '0');
    const dd = String(day).padStart(2, '0');
    const dateStr = `${year}-${mm}-${dd}`;
    return allItems.filter((entry) => entry.cw.dueDate === dateStr);
  }

  return (
    <div className="space-y-6">
      {/* Interactive Monthly Calendar */}
      <div className="glass-panel rounded-3xl p-6">
        <div className="flex items-center justify-between gap-4 border-b border-white/15 pb-4">
          <h1 className="text-xl font-semibold capitalize text-white">{monthLabel}</h1>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCursor(new Date(year, month - 1, 1))}
              aria-label="Previous month"
              className="rounded-xl border border-white/20 bg-white/10 p-2 text-white hover:bg-white/20 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setCursor(new Date(year, month + 1, 1))}
              aria-label="Next month"
              className="rounded-xl border border-white/20 bg-white/10 p-2 text-white hover:bg-white/20 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-7 gap-2 text-center text-xs font-medium text-white/65">
          {dayNames.map((dn) => (
            <div key={dn} className="py-1">
              {dn}
            </div>
          ))}
        </div>

        <div className="mt-2 grid grid-cols-7 gap-2">
          {Array.from({ length: firstDayOffset }).map((_, idx) => (
            <div key={`empty-${idx}`} className="min-h-[72px] rounded-xl bg-white/3" />
          ))}

          {Array.from({ length: daysInMonth }).map((_, idx) => {
            const day = idx + 1;
            const dayItems = itemsForDay(day);
            return (
              <div
                key={day}
                className="min-h-[72px] rounded-xl border border-white/12 bg-white/6 p-2"
              >
                <div className="text-xs font-semibold text-white/80 tabular-nums">{day}</div>
                <div className="mt-1 space-y-1">
                  {dayItems.map(({ cls, cw }) => (
                    <button
                      key={cw.id}
                      type="button"
                      onClick={() => onOpenItem(cls.id, cw.id)}
                      className="block w-full truncate rounded-md bg-white px-1.5 py-0.5 text-left text-[10px] font-semibold text-slate-950 hover:bg-white/90 cursor-pointer"
                      title={`${cls.title}: ${cw.title}`}
                    >
                      {cw.title}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Agenda List */}
      <div className="glass-panel rounded-3xl p-6">
        <h2 className="text-base font-semibold text-white">{t(lang, 'upcomingBoxTitle')}</h2>
        {allItems.length === 0 ? (
          <p className="mt-3 text-sm text-white/70">{t(lang, 'noUpcoming')}</p>
        ) : (
          <div className="mt-4 space-y-2.5">
            {allItems.map(({ cls, cw }) => {
              const sub = activeProfileId
                ? cls.submissions.find(
                    (s) => s.classworkId === cw.id && s.profileId === activeProfileId
                  )
                : undefined;
              return (
                <button
                  key={`${cls.id}-${cw.id}`}
                  type="button"
                  onClick={() => onOpenItem(cls.id, cw.id)}
                  className="flex w-full flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/15 bg-white/8 p-4 text-left hover:bg-white/14 cursor-pointer"
                >
                  <div>
                    <div className="text-sm font-semibold text-white">{cw.title}</div>
                    <div className="text-xs text-white/70">
                      {cls.title} · {formatShortDate(cw.dueDate, lang)}
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-white tabular-nums">
                    {sub?.status === 'graded'
                      ? `${sub.score}/${cw.maxPoints}`
                      : sub?.status === 'turned_in'
                      ? t(lang, 'statusTurnedIn')
                      : t(lang, 'statusAssigned')}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
