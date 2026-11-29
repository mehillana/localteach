import { FormEvent, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Link2,
  Plus,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import {
  ClassworkItem,
  ClassworkType,
  Language,
  Profile,
  ProjectMilestone,
  QuestionKind,
  QuizQuestion,
  RubricCriterion,
  Submission,
} from '../types/classroom';
import { formatShortDate, t } from '../i18n/translations';
import { calculateRubricTotal, scoreQuizOrExam } from '../utils/classroomLogic';
import { encodeSubmissionCode } from '../utils/syncCodec';

interface ClassworkCreateModalProps {
  lang: Language;
  onClose: () => void;
  onCreate: (item: Omit<ClassworkItem, 'id' | 'createdAt' | 'comments'>) => void;
}

export function ClassworkCreateModal({ lang, onClose, onCreate }: ClassworkCreateModalProps) {
  const [type, setType] = useState<ClassworkType>('assignment');
  const [title, setTitle] = useState('');
  const [topic, setTopic] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('2026-12-20');
  const [maxPoints, setMaxPoints] = useState(20);
  const [timeLimitMinutes, setTimeLimitMinutes] = useState(15);
  const [resourceUrl, setResourceUrl] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [questions, setQuestions] = useState<QuizQuestion[]>([
    {
      id: `q-${Date.now()}`,
      prompt: '',
      kind: 'single',
      options: ['', '', ''],
      correctIndices: [0],
      acceptedAnswers: [],
      points: 10,
    },
  ]);

  const [milestones, setMilestones] = useState<ProjectMilestone[]>([
    { id: `ms-${Date.now()}-1`, title: '' },
    { id: `ms-${Date.now()}-2`, title: '' },
  ]);

  const [rubric, setRubric] = useState<RubricCriterion[]>([
    {
      id: `rub-${Date.now()}`,
      title: lang === 'ca' ? 'Qualitat i rigor' : 'Quality & Rigor',
      maxPoints: 10,
      levels: [
        { label: lang === 'ca' ? 'Excel·lent' : 'Excellent', points: 10, description: '100%' },
        { label: lang === 'ca' ? 'Assolit' : 'Proficient', points: 7, description: '70%' },
        { label: lang === 'ca' ? 'En procés' : 'Developing', points: 4, description: '40%' },
      ],
    },
  ]);

  const isQuizOrExam = type === 'quiz' || type === 'exam';

  function addQuestion() {
    setQuestions((prev) => [
      ...prev,
      {
        id: `q-${Date.now()}-${prev.length}`,
        prompt: '',
        kind: 'single',
        options: ['', '', ''],
        correctIndices: [0],
        acceptedAnswers: [],
        points: 10,
      },
    ]);
  }

  function updateQuestion(idx: number, patch: Partial<QuizQuestion>) {
    setQuestions((prev) => prev.map((q, i) => (i === idx ? { ...q, ...patch } : q)));
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (title.trim().length < 2) {
      setErrorMsg(t(lang, 'errCwTitle'));
      return;
    }

    const cleanedQuestions = isQuizOrExam
      ? questions
          .filter((q) => q.prompt.trim().length > 0)
          .map((q) => ({
            ...q,
            options: q.kind === 'short' ? [] : q.options.map((o) => o.trim() || 'Opció'),
          }))
      : undefined;

    const computedMax =
      type === 'material'
        ? 0
        : isQuizOrExam && cleanedQuestions && cleanedQuestions.length > 0
        ? cleanedQuestions.reduce((sum, q) => sum + (q.points || 10), 0)
        : Number(maxPoints) || 20;

    onCreate({
      type,
      title: title.trim(),
      topic: topic.trim() || (lang === 'ca' ? 'General' : 'General'),
      description: description.trim(),
      dueDate,
      maxPoints: computedMax,
      timeLimitMinutes: type === 'exam' ? Number(timeLimitMinutes) || 15 : undefined,
      resourceUrl: resourceUrl.trim() || undefined,
      questions: cleanedQuestions,
      milestones:
        type === 'project'
          ? milestones.filter((m) => m.title.trim().length > 0)
          : undefined,
      rubric:
        type === 'assignment' || type === 'project'
          ? rubric.filter((r) => r.title.trim().length > 0)
          : undefined,
    });
    onClose();
  }

  const typeButtons: { id: ClassworkType; label: string }[] = [
    { id: 'assignment', label: t(lang, 'typeAssignment') },
    { id: 'quiz', label: t(lang, 'typeQuiz') },
    { id: 'project', label: t(lang, 'typeProject') },
    { id: 'question', label: t(lang, 'typeQuestion') },
    { id: 'exam', label: t(lang, 'typeExam') },
    { id: 'material', label: t(lang, 'typeMaterial') },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cw-create-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-md"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="glass-panel max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl p-6 md:p-8"
      >
        <div className="flex items-center justify-between gap-4 border-b border-white/15 pb-4">
          <h2 id="cw-create-title" className="text-xl font-semibold text-white">
            {t(lang, 'newClassworkBtn')}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t(lang, 'close')}
            className="rounded-xl border border-white/15 bg-white/10 p-2 text-white/80 hover:bg-white/20 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          {/* Type selector */}
          <div className="flex flex-wrap gap-1.5 rounded-2xl border border-white/15 bg-white/8 p-1.5">
            {typeButtons.map((tb) => (
              <button
                key={tb.id}
                type="button"
                onClick={() => setType(tb.id)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  type === tb.id ? 'bg-white text-slate-950' : 'text-white/80 hover:text-white'
                }`}
              >
                {tb.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="cw-title" className="mb-1.5 block text-xs font-medium text-white/80">
                {t(lang, 'cwTitleLabel')}
              </label>
              <input
                id="cw-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={lang === 'ca' ? 'Ex: Quiz sobre Ecosistemes' : 'e.g. Ecosystems Quiz'}
                className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label htmlFor="cw-topic" className="mb-1.5 block text-xs font-medium text-white/80">
                {t(lang, 'cwTopicLabel')}
              </label>
              <input
                id="cw-topic"
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Tema 1"
                className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="cw-desc" className="mb-1.5 block text-xs font-medium text-white/80">
              {t(lang, 'cwDescLabel')}
            </label>
            <textarea
              id="cw-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="cw-due" className="mb-1.5 block text-xs font-medium text-white/80">
                {t(lang, 'dueDateLabel')}
              </label>
              <input
                id="cw-due"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="glass-input w-full rounded-xl px-3.5 py-2 text-sm"
              />
            </div>

            {!isQuizOrExam && type !== 'material' && (
              <div>
                <label htmlFor="cw-pts" className="mb-1.5 block text-xs font-medium text-white/80">
                  {t(lang, 'cwPointsLabel')}
                </label>
                <input
                  id="cw-pts"
                  type="number"
                  min={1}
                  max={500}
                  value={maxPoints}
                  onChange={(e) => setMaxPoints(Number(e.target.value))}
                  className="glass-input w-full rounded-xl px-3.5 py-2 text-sm tabular-nums"
                />
              </div>
            )}

            {type === 'exam' && (
              <div>
                <label htmlFor="cw-time" className="mb-1.5 block text-xs font-medium text-white/80">
                  {t(lang, 'cwTimeLimitLabel')}
                </label>
                <input
                  id="cw-time"
                  type="number"
                  min={1}
                  max={180}
                  value={timeLimitMinutes}
                  onChange={(e) => setTimeLimitMinutes(Number(e.target.value))}
                  className="glass-input w-full rounded-xl px-3.5 py-2 text-sm tabular-nums"
                />
              </div>
            )}
          </div>

          <div>
            <label htmlFor="cw-resource" className="mb-1.5 block text-xs font-medium text-white/80">
              {t(lang, 'cwResourceUrlLabel')}
            </label>
            <input
              id="cw-resource"
              type="url"
              value={resourceUrl}
              onChange={(e) => setResourceUrl(e.target.value)}
              placeholder="https://..."
              className="glass-input w-full rounded-xl px-3.5 py-2 text-sm"
            />
          </div>

          {/* Quiz / Exam Question Builder */}
          {isQuizOrExam && (
            <div className="space-y-4 border-t border-white/15 pt-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white">
                  {lang === 'ca' ? 'Preguntes' : 'Questions'} ({questions.length})
                </h3>
                <button
                  type="button"
                  onClick={addQuestion}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>{t(lang, 'addQuestionBtn')}</span>
                </button>
              </div>

              {questions.map((q, idx) => (
                <div
                  key={q.id}
                  className="space-y-3 rounded-2xl border border-white/15 bg-white/6 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-white/85">
                      {lang === 'ca' ? `Pregunta ${idx + 1}` : `Question ${idx + 1}`}
                    </span>
                    <div className="flex items-center gap-2">
                      <select
                        value={q.kind}
                        onChange={(e) =>
                          updateQuestion(idx, {
                            kind: e.target.value as QuestionKind,
                            correctIndices: [0],
                          })
                        }
                        className="glass-input rounded-lg px-2.5 py-1 text-xs"
                      >
                        <option value="single">
                          {lang === 'ca' ? 'Opció única' : 'Single choice'}
                        </option>
                        <option value="multiple">
                          {lang === 'ca' ? 'Múltiples opcions' : 'Multiple choice'}
                        </option>
                        <option value="short">
                          {lang === 'ca' ? 'Resposta curta' : 'Short answer'}
                        </option>
                      </select>

                      <input
                        type="number"
                        min={1}
                        max={100}
                        value={q.points}
                        onChange={(e) =>
                          updateQuestion(idx, { points: Number(e.target.value) || 10 })
                        }
                        aria-label={t(lang, 'cwPointsLabel')}
                        className="glass-input w-16 rounded-lg px-2 py-1 text-right text-xs tabular-nums"
                      />

                      {questions.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setQuestions((prev) => prev.filter((_, i) => i !== idx))
                          }
                          aria-label={t(lang, 'delete')}
                          className="rounded-lg p-1 text-white/60 hover:bg-red-500/25 hover:text-white cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <input
                    type="text"
                    value={q.prompt}
                    onChange={(e) => updateQuestion(idx, { prompt: e.target.value })}
                    placeholder={t(lang, 'questionPromptPlaceholder')}
                    className="glass-input w-full rounded-xl px-3 py-2 text-sm"
                  />

                  {q.kind === 'short' ? (
                    <input
                      type="text"
                      value={q.acceptedAnswers?.[0] || ''}
                      onChange={(e) =>
                        updateQuestion(idx, {
                          acceptedAnswers: e.target.value ? [e.target.value] : [],
                        })
                      }
                      placeholder={t(lang, 'acceptedAnswerPlaceholder')}
                      className="glass-input w-full rounded-xl px-3 py-2 text-xs"
                    />
                  ) : (
                    <div className="space-y-2">
                      {q.options.map((opt, optIdx) => {
                        const isCorrect = q.correctIndices.includes(optIdx);
                        return (
                          <div key={optIdx} className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                if (q.kind === 'single') {
                                  updateQuestion(idx, { correctIndices: [optIdx] });
                                } else {
                                  const next = isCorrect
                                    ? q.correctIndices.filter((c) => c !== optIdx)
                                    : [...q.correctIndices, optIdx];
                                  updateQuestion(idx, {
                                    correctIndices: next.length ? next : [optIdx],
                                  });
                                }
                              }}
                              aria-label={`Mark option ${optIdx + 1} correct`}
                              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border text-xs cursor-pointer ${
                                isCorrect
                                  ? 'border-white bg-white text-slate-950'
                                  : 'border-white/25 bg-white/8 text-white/60'
                              }`}
                            >
                              <Check className="h-3.5 w-3.5" />
                            </button>
                            <input
                              type="text"
                              value={opt}
                              onChange={(e) => {
                                const nextOpts = [...q.options];
                                nextOpts[optIdx] = e.target.value;
                                updateQuestion(idx, { options: nextOpts });
                              }}
                              placeholder={`${t(lang, 'optionPlaceholder')} ${optIdx + 1}`}
                              className="glass-input flex-1 rounded-xl px-3 py-1.5 text-xs"
                            />
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Project Milestones Builder */}
          {type === 'project' && (
            <div className="space-y-3 border-t border-white/15 pt-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white">{t(lang, 'milestonesTitle')}</h3>
                <button
                  type="button"
                  onClick={() =>
                    setMilestones((prev) => [
                      ...prev,
                      { id: `ms-${Date.now()}-${prev.length}`, title: '' },
                    ])
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>{t(lang, 'addMilestoneBtn')}</span>
                </button>
              </div>
              {milestones.map((ms, idx) => (
                <input
                  key={ms.id}
                  type="text"
                  value={ms.title}
                  onChange={(e) =>
                    setMilestones((prev) =>
                      prev.map((m, i) => (i === idx ? { ...m, title: e.target.value } : m))
                    )
                  }
                  placeholder={`${lang === 'ca' ? 'Fita' : 'Milestone'} ${idx + 1}`}
                  className="glass-input w-full rounded-xl px-3 py-2 text-xs"
                />
              ))}
            </div>
          )}

          {/* Rubric Preview/Editor for Assignment/Project */}
          {(type === 'assignment' || type === 'project') && (
            <div className="space-y-2 border-t border-white/15 pt-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white/85">{t(lang, 'rubricTitle')}</span>
                <button
                  type="button"
                  onClick={() =>
                    setRubric((prev) => [
                      ...prev,
                      {
                        id: `rub-${Date.now()}`,
                        title: '',
                        maxPoints: 10,
                        levels: [
                          { label: '100%', points: 10, description: 'Complert' },
                          { label: '50%', points: 5, description: 'Parcial' },
                        ],
                      },
                    ])
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-white/20 bg-white/10 px-2.5 py-1 text-xs text-white hover:bg-white/20 cursor-pointer"
                >
                  <Plus className="h-3 w-3" />
                  <span>{t(lang, 'addCriterionBtn')}</span>
                </button>
              </div>
              {rubric.map((r, idx) => (
                <input
                  key={r.id}
                  type="text"
                  value={r.title}
                  onChange={(e) =>
                    setRubric((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, title: e.target.value } : item
                      )
                    )
                  }
                  placeholder={lang === 'ca' ? 'Nom del criteri d’avaluació' : 'Rubric criterion'}
                  className="glass-input w-full rounded-xl px-3 py-2 text-xs"
                />
              ))}
            </div>
          )}

          {errorMsg && (
            <p className="rounded-xl border border-red-400/40 bg-red-500/20 px-3.5 py-2 text-xs text-white">
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            className="w-full rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-950 shadow-lg hover:bg-white/90 cursor-pointer"
          >
            {t(lang, 'createActivitySubmit')}
          </button>
        </form>
      </motion.div>
    </div>
  );
}

interface ClassworkDetailModalProps {
  lang: Language;
  classCode: string;
  item: ClassworkItem;
  activeProfile: Profile;
  isOrganizer: boolean;
  submissions: Submission[];
  onClose: () => void;
  onSaveSubmission: (submission: Submission) => void;
  onGradeSubmission: (classworkId: string, profileId: string, score: number, feedback: string, rubricSelections?: Record<string, number>) => void;
  onAddComment: (classworkId: string, content: string) => void;
}

export function ClassworkDetailModal({
  lang,
  classCode,
  item,
  activeProfile,
  isOrganizer,
  submissions,
  onClose,
  onSaveSubmission,
  onGradeSubmission,
  onAddComment,
}: ClassworkDetailModalProps) {
  const existingSub = submissions.find(
    (s) => s.classworkId === item.id && s.profileId === activeProfile.id
  );

  const [viewMode, setViewMode] = useState<'participant' | 'organizer'>(
    isOrganizer ? 'organizer' : 'participant'
  );
  const [textResponse, setTextResponse] = useState(existingSub?.textResponse || '');
  const [linkUrl, setLinkUrl] = useState(existingSub?.linkUrl || '');
  const [completedMilestones, setCompletedMilestones] = useState<string[]>(
    existingSub?.completedMilestoneIds || []
  );
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number[] | string>>(
    existingSub?.quizAnswers || {}
  );

  // Exam timer state
  const isExam = item.type === 'exam';
  const [examStarted, setExamStarted] = useState(!isExam || Boolean(existingSub));
  const [secondsLeft, setSecondsLeft] = useState((item.timeLimitMinutes || 15) * 60);

  // Comment input
  const [commentText, setCommentText] = useState('');
  const [copiedSubCode, setCopiedSubCode] = useState(false);

  // Organizer grading state
  const [selectedStudentId, setSelectedStudentId] = useState<string>(
    submissions.find((s) => s.classworkId === item.id)?.profileId || ''
  );
  const selectedStudentSub = submissions.find(
    (s) => s.classworkId === item.id && s.profileId === selectedStudentId
  );
  const [gradeScore, setGradeScore] = useState<string>(
    typeof selectedStudentSub?.score === 'number' ? String(selectedStudentSub.score) : ''
  );
  const [gradeFeedback, setGradeFeedback] = useState<string>(selectedStudentSub?.feedback || '');
  const [rubricSel, setRubricSel] = useState<Record<string, number>>(
    selectedStudentSub?.rubricSelections || {}
  );

  useEffect(() => {
    if (!isExam || !examStarted || existingSub) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isExam, examStarted, existingSub]);

  const isQuizOrExam = item.type === 'quiz' || item.type === 'exam';
  const questions = item.questions || [];

  function handleQuizSubmit(e: FormEvent) {
    e.preventDefault();
    const result = scoreQuizOrExam(questions, quizAnswers);
    const needsManual = result.breakdown.some((b) => b.requiresManualReview);
    const submission: Submission = {
      id: existingSub?.id || `sub-${Date.now()}`,
      classworkId: item.id,
      profileId: activeProfile.id,
      profileName: activeProfile.name,
      status: needsManual ? 'turned_in' : 'graded',
      quizAnswers,
      score: result.autoScore,
      submittedAt: new Date().toISOString(),
      gradedAt: needsManual ? undefined : new Date().toISOString(),
    };
    onSaveSubmission(submission);
  }

  function handleWorkSubmit(e: FormEvent) {
    e.preventDefault();
    const submission: Submission = {
      id: existingSub?.id || `sub-${Date.now()}`,
      classworkId: item.id,
      profileId: activeProfile.id,
      profileName: activeProfile.name,
      status: existingSub?.status === 'graded' ? 'graded' : 'turned_in',
      textResponse: textResponse.trim(),
      linkUrl: linkUrl.trim(),
      completedMilestoneIds: completedMilestones,
      score: existingSub?.score,
      feedback: existingSub?.feedback,
      submittedAt: new Date().toISOString(),
    };
    onSaveSubmission(submission);
  }

  async function handleCopySubmissionToken() {
    if (!existingSub) return;
    const code = encodeSubmissionCode(classCode, existingSub);
    try {
      await navigator.clipboard.writeText(code);
      setCopiedSubCode(true);
      setTimeout(() => setCopiedSubCode(false), 2000);
    } catch {
      // Ignore clipboard restriction
    }
  }

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  const itemSubmissions = submissions.filter((s) => s.classworkId === item.id);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cw-detail-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-md"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="glass-panel max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl p-6 md:p-8"
      >
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/15 pb-5">
          <div>
            <div className="text-xs font-medium text-white/70">
              {item.topic} · {formatShortDate(item.dueDate, lang)} · {item.maxPoints}{' '}
              {t(lang, 'pointsLabel')}
              {item.timeLimitMinutes ? ` · ${item.timeLimitMinutes} ${t(lang, 'minutesLabel')}` : ''}
            </div>
            <h2 id="cw-detail-title" className="mt-1 text-2xl font-semibold text-white">
              {item.title}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {isOrganizer && (
              <button
                type="button"
                onClick={() =>
                  setViewMode((m) => (m === 'organizer' ? 'participant' : 'organizer'))
                }
                className="rounded-xl border border-white/25 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/20 cursor-pointer"
              >
                {viewMode === 'organizer'
                  ? t(lang, 'organizerPreviewToggle')
                  : t(lang, 'organizerEditToggle')}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={t(lang, 'close')}
              className="rounded-xl border border-white/15 bg-white/10 p-2 text-white/80 hover:bg-white/20 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-white/85">{item.description}</p>

        {item.resourceUrl && (
          <a
            href={item.resourceUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20"
          >
            <Link2 className="h-3.5 w-3.5" />
            <span>{t(lang, 'openResourceLink')}</span>
          </a>
        )}

        {/* ORGANIZER GRADING VIEW */}
        {viewMode === 'organizer' && isOrganizer ? (
          <div className="mt-6 space-y-5 border-t border-white/15 pt-5">
            <h3 className="text-base font-semibold text-white">
              {t(lang, 'gradeSubmissionTitle')} ({itemSubmissions.length})
            </h3>

            {itemSubmissions.length === 0 ? (
              <p className="rounded-2xl border border-white/15 bg-white/6 p-5 text-sm text-white/70">
                {t(lang, 'noSubmissionsGradebook')}
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
                <div className="space-y-2 md:col-span-4">
                  {itemSubmissions.map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => {
                        setSelectedStudentId(sub.profileId);
                        setGradeScore(typeof sub.score === 'number' ? String(sub.score) : '');
                        setGradeFeedback(sub.feedback || '');
                        setRubricSel(sub.rubricSelections || {});
                      }}
                      className={`flex w-full items-center justify-between rounded-2xl border px-3.5 py-3 text-left transition-colors cursor-pointer ${
                        selectedStudentId === sub.profileId
                          ? 'border-white/55 bg-white/18'
                          : 'border-white/15 bg-white/6 hover:bg-white/12'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium text-white">
                          {sub.profileName}
                        </div>
                        <div className="text-xs text-white/65">
                          {sub.status === 'graded'
                            ? `${sub.score}/${item.maxPoints}`
                            : t(lang, 'statusTurnedIn')}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>

                {selectedStudentSub && (
                  <div className="space-y-4 rounded-2xl border border-white/15 bg-white/6 p-5 md:col-span-8">
                    <div>
                      <div className="text-xs font-medium text-white/70">
                        {selectedStudentSub.profileName}
                      </div>
                      {selectedStudentSub.textResponse && (
                        <p className="mt-2 whitespace-pre-wrap text-sm text-white">
                          {selectedStudentSub.textResponse}
                        </p>
                      )}
                      {selectedStudentSub.linkUrl && (
                        <a
                          href={selectedStudentSub.linkUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-2 inline-block text-xs text-white underline"
                        >
                          {selectedStudentSub.linkUrl}
                        </a>
                      )}
                    </div>

                    {/* Interactive Rubric Evaluator if rubric exists */}
                    {item.rubric && item.rubric.length > 0 && (
                      <div className="space-y-3 border-t border-white/15 pt-4">
                        <div className="text-xs font-semibold text-white">{t(lang, 'rubricTitle')}</div>
                        {item.rubric.map((crit) => (
                          <div key={crit.id} className="space-y-1.5">
                            <div className="text-xs text-white/85">
                              {crit.title} ({crit.maxPoints} {t(lang, 'pointsLabel')})
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {crit.levels.map((lvl, lIdx) => {
                                const active = rubricSel[crit.id] === lIdx;
                                return (
                                  <button
                                    key={lIdx}
                                    type="button"
                                    onClick={() => {
                                      const next = { ...rubricSel, [crit.id]: lIdx };
                                      setRubricSel(next);
                                      const calc = calculateRubricTotal(item.rubric || [], next);
                                      setGradeScore(String(calc));
                                    }}
                                    className={`rounded-lg border px-2.5 py-1.5 text-xs transition-colors cursor-pointer ${
                                      active
                                        ? 'border-white bg-white text-slate-950 font-semibold'
                                        : 'border-white/20 bg-white/8 text-white/80 hover:bg-white/15'
                                    }`}
                                  >
                                    {lvl.label} ({lvl.points})
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-3 border-t border-white/15 pt-4 sm:grid-cols-3">
                      <div>
                        <label
                          htmlFor="grade-score-input"
                          className="mb-1 block text-xs text-white/75"
                        >
                          {t(lang, 'manualScoreLabel')} (/{item.maxPoints})
                        </label>
                        <input
                          id="grade-score-input"
                          type="number"
                          min={0}
                          max={item.maxPoints}
                          value={gradeScore}
                          onChange={(e) => setGradeScore(e.target.value)}
                          className="glass-input w-full rounded-xl px-3 py-2 text-sm tabular-nums"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label
                          htmlFor="grade-feedback-input"
                          className="mb-1 block text-xs text-white/75"
                        >
                          {t(lang, 'feedbackLabel')}
                        </label>
                        <input
                          id="grade-feedback-input"
                          type="text"
                          value={gradeFeedback}
                          onChange={(e) => setGradeFeedback(e.target.value)}
                          className="glass-input w-full rounded-xl px-3 py-2 text-sm"
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        onGradeSubmission(
                          item.id,
                          selectedStudentSub.profileId,
                          Math.max(0, Math.min(item.maxPoints, Number(gradeScore) || 0)),
                          gradeFeedback,
                          rubricSel
                        )
                      }
                      className="rounded-xl bg-white px-5 py-2.5 text-xs font-semibold text-slate-950 hover:bg-white/90 cursor-pointer"
                    >
                      {t(lang, 'saveGradeBtn')}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          /* PARTICIPANT / RUNNER VIEW */
          <div className="mt-6 space-y-6 border-t border-white/15 pt-5">
            {existingSub && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/30 bg-white/12 p-4">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-white" aria-hidden="true" />
                  <div>
                    <div className="text-sm font-semibold text-white">
                      {existingSub.status === 'graded'
                        ? `${t(lang, 'scoreAchieved')}: ${existingSub.score}/${item.maxPoints}`
                        : t(lang, 'statusTurnedIn')}
                    </div>
                    {existingSub.feedback && (
                      <div className="text-xs text-white/80">{existingSub.feedback}</div>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCopySubmissionToken}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/15 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/25 cursor-pointer"
                >
                  {copiedSubCode ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>
                    {copiedSubCode ? t(lang, 'copied') : t(lang, 'exportSubmissionCodeBtn')}
                  </span>
                </button>
              </div>
            )}

            {/* QUIZ OR EXAM RUNNER */}
            {isQuizOrExam ? (
              !examStarted ? (
                <div className="rounded-2xl border border-white/20 bg-white/8 p-6 text-center">
                  <Clock className="mx-auto mb-3 h-8 w-8 text-white" aria-hidden="true" />
                  <h3 className="text-lg font-semibold text-white">{item.title}</h3>
                  <p className="mt-1 text-sm text-white/75">
                    {questions.length} {lang === 'ca' ? 'preguntes' : 'questions'} ·{' '}
                    {item.timeLimitMinutes} {t(lang, 'minutesLabel')}
                  </p>
                  <button
                    type="button"
                    onClick={() => setExamStarted(true)}
                    className="mt-5 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-slate-950 hover:bg-white/90 cursor-pointer"
                  >
                    {t(lang, 'startExamBtn')}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleQuizSubmit} className="space-y-4">
                  {isExam && !existingSub && (
                    <div className="flex items-center justify-between rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm">
                      <span className="text-white/80">{t(lang, 'timeRemainingLabel')}</span>
                      <span className="font-mono font-semibold text-white tabular-nums">
                        {mm}:{ss}
                      </span>
                    </div>
                  )}

                  {questions.map((q, idx) => {
                    const ans = quizAnswers[q.id];
                    const scoreInfo = existingSub
                      ? scoreQuizOrExam([q], quizAnswers).breakdown[0]
                      : null;

                    return (
                      <div
                        key={q.id}
                        className="rounded-2xl border border-white/15 bg-white/6 p-5"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <h4 className="text-sm font-semibold text-white">
                            {idx + 1}. {q.prompt}
                          </h4>
                          <span className="shrink-0 font-mono text-xs text-white/70 tabular-nums">
                            {q.points} {t(lang, 'pointsLabel')}
                          </span>
                        </div>

                        {q.kind === 'short' ? (
                          <input
                            type="text"
                            disabled={Boolean(existingSub)}
                            value={typeof ans === 'string' ? ans : ''}
                            onChange={(e) =>
                              setQuizAnswers({ ...quizAnswers, [q.id]: e.target.value })
                            }
                            placeholder={lang === 'ca' ? 'Escriu la resposta...' : 'Type your answer...'}
                            className="glass-input mt-3 w-full rounded-xl px-3.5 py-2.5 text-sm"
                          />
                        ) : (
                          <div className="mt-3 space-y-2">
                            {q.options.map((opt, optIdx) => {
                              const selectedArr = Array.isArray(ans) ? ans : [];
                              const isSelected = selectedArr.includes(optIdx);
                              return (
                                <button
                                  key={optIdx}
                                  type="button"
                                  disabled={Boolean(existingSub)}
                                  onClick={() => {
                                    if (q.kind === 'single') {
                                      setQuizAnswers({ ...quizAnswers, [q.id]: [optIdx] });
                                    } else {
                                      const next = isSelected
                                        ? selectedArr.filter((i) => i !== optIdx)
                                        : [...selectedArr, optIdx];
                                      setQuizAnswers({ ...quizAnswers, [q.id]: next });
                                    }
                                  }}
                                  className={`flex w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left text-sm transition-colors cursor-pointer ${
                                    isSelected
                                      ? 'border-white bg-white text-slate-950 font-medium'
                                      : 'border-white/15 bg-white/6 text-white/90 hover:bg-white/14'
                                  }`}
                                >
                                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-current text-xs">
                                    {isSelected ? <Check className="h-3.5 w-3.5" /> : null}
                                  </span>
                                  <span>{opt}</span>
                                </button>
                              );
                            })}
                          </div>
                        )}

                        {scoreInfo && (
                          <div className="mt-3 text-xs text-white/80">
                            {scoreInfo.isCorrect
                              ? `✓ ${scoreInfo.earned}/${scoreInfo.max}`
                              : `✕ 0/${scoreInfo.max}`}
                            {q.explanation ? ` · ${q.explanation}` : ''}
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {!existingSub && (
                    <button
                      type="submit"
                      className="w-full rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-950 shadow-lg hover:bg-white/90 cursor-pointer"
                    >
                      {t(lang, 'submitQuizBtn')}
                    </button>
                  )}
                </form>
              )
            ) : (
              /* ASSIGNMENT / PROJECT / QUESTION SUBMISSION FORM */
              <form onSubmit={handleWorkSubmit} className="space-y-4">
                {item.milestones && item.milestones.length > 0 && (
                  <div className="rounded-2xl border border-white/15 bg-white/6 p-4">
                    <div className="mb-2.5 text-xs font-semibold text-white">
                      {t(lang, 'milestonesTitle')}
                    </div>
                    <div className="space-y-2">
                      {item.milestones.map((ms) => {
                        const checked = completedMilestones.includes(ms.id);
                        return (
                          <button
                            key={ms.id}
                            type="button"
                            onClick={() =>
                              setCompletedMilestones((prev) =>
                                checked ? prev.filter((id) => id !== ms.id) : [...prev, ms.id]
                              )
                            }
                            className="flex w-full items-center gap-2.5 rounded-xl border border-white/12 bg-white/6 px-3 py-2 text-left text-xs text-white hover:bg-white/12 cursor-pointer"
                          >
                            <span
                              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                                checked
                                  ? 'border-white bg-white text-slate-950'
                                  : 'border-white/35'
                              }`}
                            >
                              {checked && <Check className="h-3 w-3" />}
                            </span>
                            <span className={checked ? 'line-through text-white/65' : ''}>
                              {ms.title}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <textarea
                  rows={4}
                  value={textResponse}
                  onChange={(e) => setTextResponse(e.target.value)}
                  placeholder={t(lang, 'responsePlaceholder')}
                  className="glass-input w-full rounded-2xl px-4 py-3 text-sm"
                />

                <input
                  type="url"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder={t(lang, 'linkAttachmentPlaceholder')}
                  className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
                />

                <button
                  type="submit"
                  className="rounded-xl bg-white px-6 py-3 text-sm font-semibold text-slate-950 shadow-lg hover:bg-white/90 cursor-pointer"
                >
                  {existingSub ? t(lang, 'updateWorkBtn') : t(lang, 'submitWorkBtn')}
                </button>
              </form>
            )}
          </div>
        )}

        {/* Class Comments Thread */}
        <div className="mt-6 border-t border-white/15 pt-5">
          <h4 className="text-xs font-semibold text-white/80">
            {item.comments.length} {t(lang, 'commentsLabel')}
          </h4>
          {item.comments.length > 0 && (
            <div className="mt-3 space-y-2.5">
              {item.comments.map((c) => (
                <div key={c.id} className="rounded-xl border border-white/12 bg-white/6 px-3.5 py-2.5">
                  <div className="text-xs font-semibold text-white">
                    {c.authorName}{' '}
                    <span className="font-normal text-white/55">
                      · {formatShortDate(c.createdAt, lang)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-white/85">{c.content}</p>
                </div>
              ))}
            </div>
          )}

          <div className="mt-3 flex gap-2">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder={t(lang, 'addCommentPlaceholder')}
              className="glass-input flex-1 rounded-xl px-3.5 py-2 text-xs"
            />
            <button
              type="button"
              onClick={() => {
                if (!commentText.trim()) return;
                onAddComment(item.id, commentText.trim());
                setCommentText('');
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/15 px-4 py-2 text-xs font-semibold text-white hover:bg-white/25 cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
              <span>{t(lang, 'sendBtn')}</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
