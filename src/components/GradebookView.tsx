import { useState } from 'react';
import { Download, Check } from 'lucide-react';
import { Classroom, Language } from '../types/classroom';
import { t } from '../i18n/translations';
import { computeStudentAverage } from '../utils/classroomLogic';

interface GradebookViewProps {
  lang: Language;
  classroom: Classroom;
  isOrganizer: boolean;
  onGradeSubmission: (classworkId: string, profileId: string, score: number, feedback: string) => void;
}

export function GradebookView({
  lang,
  classroom,
  isOrganizer,
  onGradeSubmission,
}: GradebookViewProps) {
  const [editingCell, setEditingCell] = useState<{
    classworkId: string;
    profileId: string;
    score: string;
    feedback: string;
  } | null>(null);

  const members = classroom.members;
  const items = classroom.classwork;

  function handleExportCsv() {
    const header = [
      t(lang, 'studentColumn'),
      t(lang, 'averageColumn'),
      ...items.map((cw) => `"${cw.title.replace(/"/g, '""')} (${cw.maxPoints})"`),
    ].join(',');

    const rows = members.map((m) => {
      const avg = computeStudentAverage(items, classroom.submissions, m.profileId);
      const cells = items.map((cw) => {
        const sub = classroom.submissions.find(
          (s) => s.classworkId === cw.id && s.profileId === m.profileId
        );
        if (!sub) return '';
        if (typeof sub.score === 'number') return String(sub.score);
        return sub.status === 'turned_in' ? 'Turned in' : '';
      });
      return [`"${m.name.replace(/"/g, '""')}"`, avg !== null ? `${avg}%` : '-', ...cells].join(',');
    });

    const csv = [header, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${classroom.code.toLowerCase()}-grades.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="glass-panel rounded-3xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-4">
        <div>
          <h2 className="text-lg font-semibold text-white">{t(lang, 'gradebookTitle')}</h2>
          <p className="mt-0.5 text-xs text-white/70">
            {members.length} {t(lang, 'membersCount')} · {items.length}{' '}
            {lang === 'ca' ? 'activitats' : 'activities'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-white/90 cursor-pointer"
        >
          <Download className="h-3.5 w-3.5" />
          <span>{t(lang, 'exportCsvBtn')}</span>
        </button>
      </div>

      {items.length === 0 || members.length === 0 ? (
        <p className="py-10 text-center text-sm text-white/70">{t(lang, 'noSubmissionsGradebook')}</p>
      ) : (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-white/15 text-xs text-white/70">
                <th className="py-3 pr-4 font-medium">{t(lang, 'studentColumn')}</th>
                <th className="px-3 py-3 text-right font-medium tabular-nums">
                  {t(lang, 'averageColumn')}
                </th>
                {items.map((cw) => (
                  <th key={cw.id} className="px-3 py-3 text-right font-medium">
                    <div className="max-w-[140px] truncate ml-auto text-white/90" title={cw.title}>
                      {cw.title}
                    </div>
                    <div className="text-[11px] font-normal text-white/55 tabular-nums">
                      /{cw.maxPoints} {t(lang, 'pointsLabel')}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {members.map((m) => {
                const avg = computeStudentAverage(items, classroom.submissions, m.profileId);
                return (
                  <tr key={m.profileId} className="hover:bg-white/5">
                    <td className="py-3.5 pr-4">
                      <div className="font-medium text-white">{m.name}</div>
                      <div className="text-xs text-white/60">{m.roleLabel}</div>
                    </td>
                    <td className="px-3 py-3.5 text-right font-mono font-semibold text-white tabular-nums">
                      {avg !== null ? `${avg}%` : '—'}
                    </td>
                    {items.map((cw) => {
                      const sub = classroom.submissions.find(
                        (s) => s.classworkId === cw.id && s.profileId === m.profileId
                      );
                      const isEditing =
                        editingCell?.classworkId === cw.id && editingCell?.profileId === m.profileId;

                      return (
                        <td key={cw.id} className="px-3 py-3.5 text-right tabular-nums">
                          {isEditing ? (
                            <div className="inline-flex items-center gap-1.5">
                              <input
                                type="number"
                                min={0}
                                max={cw.maxPoints}
                                value={editingCell.score}
                                onChange={(e) =>
                                  setEditingCell({ ...editingCell, score: e.target.value })
                                }
                                className="glass-input w-16 rounded-lg px-2 py-1 text-right font-mono text-xs"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const num = Math.max(
                                    0,
                                    Math.min(cw.maxPoints, Number(editingCell.score) || 0)
                                  );
                                  onGradeSubmission(
                                    cw.id,
                                    m.profileId,
                                    num,
                                    editingCell.feedback
                                  );
                                  setEditingCell(null);
                                }}
                                aria-label={t(lang, 'saveGradeBtn')}
                                className="rounded-lg bg-white p-1 text-slate-950 cursor-pointer"
                              >
                                <Check className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              disabled={!isOrganizer}
                              onClick={() =>
                                setEditingCell({
                                  classworkId: cw.id,
                                  profileId: m.profileId,
                                  score:
                                    typeof sub?.score === 'number' ? String(sub.score) : '',
                                  feedback: sub?.feedback || '',
                                })
                              }
                              className={`rounded-lg px-2 py-1 font-mono text-xs transition-colors ${
                                isOrganizer
                                  ? 'hover:bg-white/15 cursor-pointer'
                                  : 'cursor-default'
                              }`}
                            >
                              {sub?.status === 'graded' && typeof sub.score === 'number' ? (
                                <span className="font-semibold text-white">
                                  {sub.score}/{cw.maxPoints}
                                </span>
                              ) : sub?.status === 'turned_in' ? (
                                <span className="text-white/80 underline decoration-white/40">
                                  {t(lang, 'statusTurnedIn')}
                                </span>
                              ) : (
                                <span className="text-white/40">—</span>
                              )}
                            </button>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
