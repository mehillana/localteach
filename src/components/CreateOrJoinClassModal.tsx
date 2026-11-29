import { ChangeEvent, FormEvent, useState } from 'react';
import { motion } from 'motion/react';
import { KeyRound, Plus, Save, Upload, X } from 'lucide-react';
import { Classroom, Language, NatureThemeId } from '../types/classroom';
import { NATURE_THEMES } from '../data/natureGallery';
import { t } from '../i18n/translations';
import { validateClassInput } from '../utils/classroomLogic';
import { NatureImage } from './NatureImage';

interface CreateOrJoinClassModalProps {
  lang: Language;
  initialMode: 'create' | 'join' | 'edit';
  editingClass?: Classroom | null;
  onClose: () => void;
  onCreateClass: (data: {
    title: string;
    subject: string;
    section: string;
    description: string;
    natureTheme: NatureThemeId;
  }) => void;
  onUpdateClass?: (
    classId: string,
    data: {
      title: string;
      subject: string;
      section: string;
      description: string;
      natureTheme: NatureThemeId;
    }
  ) => void;
  onJoinByInput: (rawInput: string) => { ok: boolean; message: string };
}

export function CreateOrJoinClassModal({
  lang,
  initialMode,
  editingClass,
  onClose,
  onCreateClass,
  onUpdateClass,
  onJoinByInput,
}: CreateOrJoinClassModalProps) {
  const [mode, setMode] = useState<'create' | 'join' | 'edit'>(initialMode);
  const [title, setTitle] = useState(editingClass?.title || '');
  const [subject, setSubject] = useState(editingClass?.subject || '');
  const [section, setSection] = useState(editingClass?.section || '');
  const [description, setDescription] = useState(editingClass?.description || '');
  const [natureTheme, setNatureTheme] = useState<NatureThemeId>(
    editingClass?.natureTheme || 'alpine-lake'
  );
  const [joinInput, setJoinInput] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function handleCreateOrEditSubmit(e: FormEvent) {
    e.preventDefault();
    const err = validateClassInput(title, subject);
    if (err === 'title_too_short') {
      setErrorMsg(t(lang, 'errClassTitle'));
      return;
    }
    if (err === 'subject_too_short') {
      setErrorMsg(t(lang, 'errClassSubject'));
      return;
    }

    const payload = {
      title: title.trim(),
      subject: subject.trim(),
      section: section.trim(),
      description: description.trim(),
      natureTheme,
    };

    if (mode === 'edit' && editingClass && onUpdateClass) {
      onUpdateClass(editingClass.id, payload);
    } else {
      onCreateClass(payload);
    }
    onClose();
  }

  function handleJoinSubmit(e: FormEvent) {
    e.preventDefault();
    const res = onJoinByInput(joinInput);
    if (!res.ok) {
      setErrorMsg(res.message);
      return;
    }
    onClose();
  }

  function handleFileUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || '');
      const res = onJoinByInput(content);
      if (!res.ok) {
        setErrorMsg(res.message);
      } else {
        onClose();
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="class-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-md"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="glass-panel max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl p-6 md:p-8"
      >
        <div className="flex items-center justify-between gap-4 border-b border-white/15 pb-4">
          <h2 id="class-modal-title" className="text-xl font-semibold text-white">
            {mode === 'edit'
              ? t(lang, 'editClassTitle')
              : mode === 'create'
              ? t(lang, 'createClassTitle')
              : t(lang, 'joinClassTitle')}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t(lang, 'close')}
            className="rounded-xl border border-white/15 bg-white/10 p-2 text-white/80 hover:bg-white/20 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mode Segmented Switch (hidden when editing existing class) */}
        {mode !== 'edit' && (
          <div className="mt-5 inline-flex rounded-xl border border-white/15 bg-white/8 p-1">
            <button
              type="button"
              onClick={() => {
                setMode('create');
                setErrorMsg(null);
              }}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                mode === 'create' ? 'bg-white text-slate-950' : 'text-white/80 hover:text-white'
              }`}
            >
              {t(lang, 'createClass')}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('join');
                setErrorMsg(null);
              }}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                mode === 'join' ? 'bg-white text-slate-950' : 'text-white/80 hover:text-white'
              }`}
            >
              {t(lang, 'joinClass')}
            </button>
          </div>
        )}

        {mode === 'create' || mode === 'edit' ? (
          <form onSubmit={handleCreateOrEditSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="cls-title" className="mb-1.5 block text-xs font-medium text-white/80">
                {t(lang, 'classTitleLabel')}
              </label>
              <input
                id="cls-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={lang === 'ca' ? 'Nom de la classe...' : 'Class title...'}
                className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="cls-subject"
                  className="mb-1.5 block text-xs font-medium text-white/80"
                >
                  {t(lang, 'classSubjectLabel')}
                </label>
                <input
                  id="cls-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder={lang === 'ca' ? 'Matèria...' : 'Subject...'}
                  className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label
                  htmlFor="cls-section"
                  className="mb-1.5 block text-xs font-medium text-white/80"
                >
                  {t(lang, 'classSectionLabel')}
                </label>
                <input
                  id="cls-section"
                  type="text"
                  value={section}
                  onChange={(e) => setSection(e.target.value)}
                  placeholder={lang === 'ca' ? 'Grup / Secció...' : 'Section / Group...'}
                  className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="cls-desc" className="mb-1.5 block text-xs font-medium text-white/80">
                {t(lang, 'classDescLabel')}
              </label>
              <textarea
                id="cls-desc"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={
                  lang === 'ca'
                    ? 'Descripció breu dels objectius de la classe...'
                    : 'Brief description of the class goals...'
                }
                className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <span className="mb-2 block text-xs font-medium text-white/80">
                {t(lang, 'classThemeLabel')}
              </span>
              <div className="grid grid-cols-3 gap-2.5">
                {NATURE_THEMES.map((theme) => {
                  const selected = theme.id === natureTheme;
                  const label = lang === 'ca' ? theme.titleCa : theme.titleEn;
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => setNatureTheme(theme.id)}
                      className={`group relative aspect-16/10 overflow-hidden rounded-xl border text-left transition-all cursor-pointer ${
                        selected
                          ? 'border-2 border-white ring-2 ring-white/40'
                          : 'border-white/20 opacity-80 hover:opacity-100'
                      }`}
                    >
                      <NatureImage
                        src={theme.image}
                        alt={label}
                        className="h-full w-full"
                        scrimClass="from-slate-950/85 via-slate-950/20 to-transparent"
                      />
                      <span className="absolute inset-x-2 bottom-1.5 truncate text-[11px] font-medium text-white">
                        {label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {errorMsg && (
              <p className="rounded-xl border border-red-400/40 bg-red-500/20 px-3.5 py-2 text-xs font-medium text-white">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-950 shadow-lg hover:bg-white/90 cursor-pointer"
            >
              {mode === 'edit' ? (
                <Save className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Plus className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{mode === 'edit' ? t(lang, 'save') : t(lang, 'createClassSubmit')}</span>
            </button>
          </form>
        ) : (
          <form onSubmit={handleJoinSubmit} className="mt-5 space-y-5">
            <div>
              <label htmlFor="join-code" className="mb-1.5 block text-xs font-medium text-white/80">
                {t(lang, 'joinCodeInputLabel')}
              </label>
              <textarea
                id="join-code"
                rows={4}
                value={joinInput}
                onChange={(e) => {
                  setJoinInput(e.target.value);
                  setErrorMsg(null);
                }}
                placeholder={t(lang, 'joinCodeInputPlaceholder')}
                className="glass-input w-full rounded-xl px-3.5 py-2.5 font-mono text-xs"
              />
            </div>

            <div className="border-t border-white/15 pt-4">
              <label className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-medium text-white hover:bg-white/20 cursor-pointer">
                <Upload className="h-4 w-4" />
                <span>{t(lang, 'importClassFileLabel')}</span>
                <input
                  type="file"
                  accept="application/json,.json"
                  onChange={handleFileUpload}
                  className="sr-only"
                />
              </label>
            </div>

            {errorMsg && (
              <p className="rounded-xl border border-red-400/40 bg-red-500/20 px-3.5 py-2 text-xs font-medium text-white">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-950 shadow-lg hover:bg-white/90 cursor-pointer"
            >
              <KeyRound className="h-4 w-4" aria-hidden="true" />
              <span>{t(lang, 'joinClassSubmit')}</span>
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
}
