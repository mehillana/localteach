import { FormEvent, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  BookMarked,
  BookOpen,
  Calendar,
  Check,
  ClipboardList,
  Copy,
  FileQuestion,
  FolderKanban,
  GraduationCap,
  Home,
  KeyRound,
  Link2,
  Menu,
  Pencil,
  Pin,
  Plus,
  Search,
  Send,
  Share2,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  Classroom,
  ClassworkItem,
  ClassworkType,
  Language,
  NatureThemeId,
  Profile,
  StudyNote,
  Submission,
} from '../types/classroom';
import { NATURE_THEMES, getNatureTheme } from '../data/natureGallery';
import { formatShortDate, t } from '../i18n/translations';
import { computeClassStats } from '../utils/classroomLogic';
import { NatureImage } from './NatureImage';
import { ProfileEmblemIcon } from './ProfileEmblemIcon';
import { GradebookView } from './GradebookView';
import { FocusNatureBar } from './FocusNatureBar';
import { ClassworkCreateModal, ClassworkDetailModal } from './ClassworkModal';
import { FlashcardsPanel } from './FlashcardsPanel';
import { CalendarView } from './CalendarView';

interface WorkspaceViewProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  ambientTheme: NatureThemeId;
  onChangeTheme: (id: NatureThemeId) => void;
  profiles: Profile[];
  activeProfile: Profile | null;
  classes: Classroom[];
  notes: Record<string, StudyNote>;
  selectedClassId: string | null;
  onSelectClass: (id: string | null) => void;
  onBackToLanding: () => void;
  onOpenProfileModal: () => void;
  onOpenCreateClassModal: () => void;
  onOpenEditClassModal: (classId: string) => void;
  onOpenJoinClassModal: () => void;
  onOpenSyncModal: (classId: string) => void;
  onDeleteClass: (classId: string) => void;
  onAddAnnouncement: (
    classId: string,
    payload: {
      title?: string;
      content: string;
      pinned?: boolean;
      attachmentLabel?: string;
      attachmentUrl?: string;
    }
  ) => void;
  onAddAnnouncementComment: (classId: string, announcementId: string, content: string) => void;
  onCreateClasswork: (
    classId: string,
    item: Omit<ClassworkItem, 'id' | 'createdAt' | 'comments'>
  ) => void;
  onSaveSubmission: (classId: string, submission: Submission) => void;
  onGradeSubmission: (
    classId: string,
    classworkId: string,
    profileId: string,
    score: number,
    feedback: string,
    rubricSelections?: Record<string, number>
  ) => void;
  onAddClassworkComment: (classId: string, classworkId: string, content: string) => void;
  onAddFlashcard: (classId: string, front: string, back: string) => void;
  onDeleteFlashcard: (classId: string, cardId: string) => void;
  onUpdateNote: (classId: string, content: string) => void;
}

type WorkspaceSection = 'classes' | 'upcoming';
type ClassTab = 'stream' | 'classwork' | 'flashcards' | 'grades' | 'people';

export function WorkspaceView({
  lang,
  onChangeLang,
  ambientTheme,
  onChangeTheme,
  activeProfile,
  classes,
  notes,
  selectedClassId,
  onSelectClass,
  onBackToLanding,
  onOpenProfileModal,
  onOpenCreateClassModal,
  onOpenEditClassModal,
  onOpenJoinClassModal,
  onOpenSyncModal,
  onDeleteClass,
  onAddAnnouncement,
  onAddAnnouncementComment,
  onCreateClasswork,
  onSaveSubmission,
  onGradeSubmission,
  onAddClassworkComment,
  onAddFlashcard,
  onDeleteFlashcard,
  onUpdateNote,
}: WorkspaceViewProps) {
  const [section, setSection] = useState<WorkspaceSection>('classes');
  const [classTab, setClassTab] = useState<ClassTab>('stream');
  const [searchQuery, setSearchQuery] = useState('');
  const [cwFilter, setCwFilter] = useState<ClassworkType | 'all'>('all');
  const [showCreateCw, setShowCreateCw] = useState(false);
  const [activeCwId, setActiveCwId] = useState<string | null>(null);
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Announcement composer
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [annAttachLabel, setAnnAttachLabel] = useState('');
  const [annAttachUrl, setAnnAttachUrl] = useState('');
  const [annPinned, setAnnPinned] = useState(false);
  const [annCommentsDraft, setAnnCommentsDraft] = useState<Record<string, string>>({});

  const selectedClass = classes.find((c) => c.id === selectedClassId) || null;
  const activeNature = getNatureTheme(selectedClass ? selectedClass.natureTheme : ambientTheme);

  const filteredClasses = classes.filter((c) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      c.title.toLowerCase().includes(q) ||
      c.subject.toLowerCase().includes(q) ||
      c.code.toLowerCase().includes(q)
    );
  });

  const isOrganizer = Boolean(
    selectedClass &&
      activeProfile &&
      (selectedClass.creatorId === activeProfile.id ||
        selectedClass.members.some(
          (m) => m.profileId === activeProfile.id && m.isOrganizer
        ))
  );

  const activeClasswork =
    selectedClass?.classwork.find((cw) => cw.id === activeCwId) || null;

  async function copyShortCode(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCodeId(code);
      setTimeout(() => setCopiedCodeId(null), 1600);
    } catch {
      // Ignore clipboard error
    }
  }

  function handlePostAnnouncement(e: FormEvent) {
    e.preventDefault();
    if (!selectedClass || !activeProfile || !annContent.trim()) return;
    onAddAnnouncement(selectedClass.id, {
      title: annTitle.trim() || undefined,
      content: annContent.trim(),
      pinned: annPinned,
      attachmentLabel: annAttachLabel.trim() || undefined,
      attachmentUrl: annAttachUrl.trim() || undefined,
    });
    setAnnTitle('');
    setAnnContent('');
    setAnnAttachLabel('');
    setAnnAttachUrl('');
    setAnnPinned(false);
  }

  function renderTypeLabel(type: ClassworkType) {
    switch (type) {
      case 'assignment':
        return t(lang, 'typeAssignment');
      case 'quiz':
        return t(lang, 'typeQuiz');
      case 'project':
        return t(lang, 'typeProject');
      case 'question':
        return t(lang, 'typeQuestion');
      case 'exam':
        return t(lang, 'typeExam');
      case 'material':
        return t(lang, 'typeMaterial');
    }
  }

  function renderTypeIcon(type: ClassworkType) {
    switch (type) {
      case 'assignment':
        return <ClipboardList className="h-4 w-4 text-white" aria-hidden="true" />;
      case 'quiz':
        return <FileQuestion className="h-4 w-4 text-white" aria-hidden="true" />;
      case 'project':
        return <FolderKanban className="h-4 w-4 text-white" aria-hidden="true" />;
      case 'question':
        return <Send className="h-4 w-4 text-white" aria-hidden="true" />;
      case 'exam':
        return <GraduationCap className="h-4 w-4 text-white" aria-hidden="true" />;
      case 'material':
        return <BookMarked className="h-4 w-4 text-white" aria-hidden="true" />;
    }
  }

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-slate-950 text-white">
      {/* Live Nature Backdrop */}
      <div className="fixed inset-0 z-0">
        <AnimatePresence mode="sync">
          <motion.div
            key={activeNature.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65 }}
            className="absolute inset-0"
          >
            <NatureImage
              src={activeNature.image}
              alt={lang === 'ca' ? activeNature.titleCa : activeNature.titleEn}
              className="h-full w-full"
              scrimClass="from-slate-950/92 via-slate-950/70 to-slate-950/82"
            />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Main Layout: Sidebar + Content */}
      <div className="relative z-10 mx-auto flex min-h-screen max-w-[1440px] flex-col lg:flex-row">
        {/* Compact Mobile Top Bar (< lg) */}
        <div className="glass-panel flex items-center justify-between gap-3 border-b border-white/15 px-4 py-3 lg:hidden">
          <button
            type="button"
            onClick={() => {
              onSelectClass(null);
              setSection('classes');
              setMobileMenuOpen(false);
            }}
            className="text-base font-semibold tracking-tight text-white cursor-pointer"
          >
            {t(lang, 'brand')}
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenProfileModal}
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-white cursor-pointer"
            >
              {activeProfile ? (
                <>
                  <ProfileEmblemIcon emblem={activeProfile.emblem} className="h-3.5 w-3.5" />
                  <span className="max-w-[110px] truncate">{activeProfile.name}</span>
                </>
              ) : (
                <>
                  <UserPlus className="h-3.5 w-3.5" />
                  <span>{t(lang, 'createNewProfile')}</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? t(lang, 'close') : 'Menu'}
              aria-expanded={mobileMenuOpen}
              className="rounded-xl border border-white/20 bg-white/10 p-2 text-white cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Glassmorphic Sidebar */}
        <aside
          className={`glass-panel w-full shrink-0 flex-col justify-between border-b border-white/15 p-5 lg:flex lg:w-[270px] lg:border-b-0 lg:border-r ${
            mobileMenuOpen ? 'flex' : 'hidden'
          }`}
        >
          <div>
            {/* Brand + Return Home */}
            <div className="flex items-center justify-between gap-2 pb-5">
              <button
                type="button"
                onClick={() => {
                  onSelectClass(null);
                  setSection('classes');
                  setMobileMenuOpen(false);
                }}
                className="text-lg font-semibold tracking-tight text-white cursor-pointer"
              >
                {t(lang, 'brand')}
              </button>
              <button
                type="button"
                onClick={onBackToLanding}
                aria-label={t(lang, 'backToLanding')}
                title={t(lang, 'backToLanding')}
                className="rounded-lg border border-white/15 bg-white/8 p-1.5 text-white/80 hover:bg-white/20 hover:text-white cursor-pointer"
              >
                <Home className="h-4 w-4" />
              </button>
            </div>

            {/* Active Profile Card */}
            <button
              type="button"
              onClick={() => {
                onOpenProfileModal();
                setMobileMenuOpen(false);
              }}
              className="flex w-full items-center gap-3 rounded-2xl border border-white/20 bg-white/10 p-3 text-left transition-colors hover:bg-white/16 cursor-pointer"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-slate-950">
                {activeProfile ? (
                  <ProfileEmblemIcon emblem={activeProfile.emblem} className="h-5 w-5" />
                ) : (
                  <UserPlus className="h-5 w-5" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold text-white">
                  {activeProfile ? activeProfile.name : t(lang, 'createNewProfile')}
                </div>
                <div className="truncate text-xs text-white/70">
                  {activeProfile ? activeProfile.roleLabel : t(lang, 'profilesBtn')}
                </div>
              </div>
            </button>

            {/* Primary Navigation */}
            <nav aria-label="Workspace navigation" className="mt-5 space-y-1.5">
              <button
                type="button"
                onClick={() => {
                  onSelectClass(null);
                  setSection('classes');
                  setMobileMenuOpen(false);
                }}
                className={`flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                  !selectedClass && section === 'classes'
                    ? 'bg-white text-slate-950 font-semibold'
                    : 'text-white/85 hover:bg-white/12'
                }`}
              >
                <BookOpen className="h-4 w-4 shrink-0" />
                <span>{t(lang, 'allClasses')}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onSelectClass(null);
                  setSection('upcoming');
                  setMobileMenuOpen(false);
                }}
                className={`flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                  !selectedClass && section === 'upcoming'
                    ? 'bg-white text-slate-950 font-semibold'
                    : 'text-white/85 hover:bg-white/12'
                }`}
              >
                <Calendar className="h-4 w-4 shrink-0" />
                <span>{t(lang, 'upcomingWork')}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onOpenProfileModal();
                  setMobileMenuOpen(false);
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-white/85 transition-colors hover:bg-white/12 cursor-pointer"
              >
                <Users className="h-4 w-4 shrink-0" />
                <span>{t(lang, 'profilesBtn')}</span>
              </button>
            </nav>

            {/* Quick Class List */}
            {classes.length > 0 && (
              <div className="mt-6 border-t border-white/15 pt-4">
                <div className="mb-2 text-xs font-medium text-white/60">
                  {lang === 'ca' ? 'Les meves classes' : 'My Classes'} ({classes.length})
                </div>
                <div className="max-h-52 space-y-1 overflow-y-auto pr-1">
                  {classes.map((cls) => (
                    <button
                      key={cls.id}
                      type="button"
                      onClick={() => {
                        onSelectClass(cls.id);
                        setClassTab('stream');
                        setMobileMenuOpen(false);
                      }}
                      className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                        selectedClass?.id === cls.id
                          ? 'bg-white/20 font-semibold text-white'
                          : 'text-white/75 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <span className="truncate">{cls.title}</span>
                      <span className="shrink-0 font-mono text-[10px] text-white/55">
                        {cls.code}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Bottom Language & Ambient Nature Picker */}
          <div className="mt-6 space-y-4 border-t border-white/15 pt-4">
            {!selectedClass && (
              <div>
                <div className="mb-2 text-[11px] font-medium text-white/70">
                  {t(lang, 'natureBackdropLabel')}
                </div>
                <div className="grid grid-cols-6 gap-1.5">
                  {NATURE_THEMES.map((theme) => (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => onChangeTheme(theme.id)}
                      aria-label={lang === 'ca' ? theme.titleCa : theme.titleEn}
                      className={`aspect-video overflow-hidden rounded-md border cursor-pointer ${
                        ambientTheme === theme.id
                          ? 'border-white ring-1 ring-white'
                          : 'border-white/25 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={theme.image}
                        alt={lang === 'ca' ? theme.titleCa : theme.titleEn}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex rounded-xl border border-white/20 bg-white/8 p-1">
              <button
                type="button"
                onClick={() => onChangeLang('ca')}
                className={`flex-1 rounded-lg py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  lang === 'ca' ? 'bg-white text-slate-950' : 'text-white/75 hover:text-white'
                }`}
              >
                Català
              </button>
              <button
                type="button"
                onClick={() => onChangeLang('en')}
                className={`flex-1 rounded-lg py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  lang === 'en' ? 'bg-white text-slate-950' : 'text-white/75 hover:text-white'
                }`}
              >
                English
              </button>
            </div>
          </div>
        </aside>

        {/* Main Workspace Content */}
        <main className="flex-1 p-5 md:p-8">
          {/* Top Action Bar */}
          <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
            {selectedClass ? (
              <button
                type="button"
                onClick={() => onSelectClass(null)}
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>{t(lang, 'allClasses')}</span>
              </button>
            ) : (
              <div className="relative w-full max-w-md">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/55"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t(lang, 'searchPlaceholder')}
                  className="glass-input w-full rounded-xl py-2.5 pl-10 pr-4 text-sm"
                />
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onOpenJoinClassModal}
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur-md hover:bg-white/20 whitespace-nowrap cursor-pointer"
              >
                <KeyRound className="h-4 w-4" />
                <span>{t(lang, 'joinClass')}</span>
              </button>

              <button
                type="button"
                onClick={activeProfile ? onOpenCreateClassModal : onOpenProfileModal}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-slate-950 shadow-lg hover:bg-white/90 whitespace-nowrap cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>{activeProfile ? t(lang, 'createClass') : t(lang, 'createNewProfile')}</span>
              </button>
            </div>
          </div>

          {/* NO PROFILE YET ONBOARDING */}
          {!activeProfile && !selectedClass && (
            <div className="glass-panel rounded-3xl p-8 md:p-12 text-center max-w-2xl mx-auto mt-8">
              <UserPlus className="mx-auto mb-4 h-10 w-10 text-white" aria-hidden="true" />
              <h1 className="text-2xl font-semibold text-white">{t(lang, 'noProfilesTitle')}</h1>
              <p className="mt-2.5 text-sm leading-relaxed text-white/80">
                {t(lang, 'noProfilesDesc')}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={onOpenProfileModal}
                  className="rounded-xl bg-white px-6 py-3 text-sm font-semibold text-slate-950 shadow-lg hover:bg-white/90 cursor-pointer"
                >
                  {t(lang, 'createProfileAction')}
                </button>
                <button
                  type="button"
                  onClick={onOpenJoinClassModal}
                  className="rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-medium text-white hover:bg-white/20 cursor-pointer"
                >
                  {t(lang, 'joinWithCodeShort')}
                </button>
              </div>
            </div>
          )}

          {!activeProfile && selectedClass && (
            <div className="glass-panel rounded-3xl p-8 md:p-12 text-center max-w-2xl mx-auto mt-8">
              <UserPlus className="mx-auto mb-4 h-10 w-10 text-white" aria-hidden="true" />
              <h1 className="text-2xl font-semibold text-white">{t(lang, 'classNeedsProfileTitle')}</h1>
              <p className="mt-2.5 text-sm leading-relaxed text-white/80">{t(lang, 'classNeedsProfileDesc')}</p>
              <button
                type="button"
                onClick={onOpenProfileModal}
                className="mt-6 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-slate-950 shadow-lg hover:bg-white/90 cursor-pointer"
              >
                {t(lang, 'createProfileAction')}
              </button>
            </div>
          )}

          {/* VIEW 1: ALL CLASSES GRID */}
          {activeProfile && !selectedClass && section === 'classes' && (
            <div>
              <div className="mb-6">
                <h1 className="text-2xl font-semibold tracking-tight text-white md:text-3xl">
                  {t(lang, 'allClasses')}
                </h1>
                <p className="mt-1 text-sm text-white/75">
                  {activeProfile.name} · {activeProfile.roleLabel}
                </p>
              </div>

              {filteredClasses.length === 0 ? (
                <div className="glass-panel rounded-3xl p-12 text-center">
                  <p className="text-base text-white/80">{t(lang, 'noClassesYet')}</p>
                  <div className="mt-5 flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={onOpenCreateClassModal}
                      className="rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-slate-950 cursor-pointer"
                    >
                      {t(lang, 'createFirstClass')}
                    </button>
                    <button
                      type="button"
                      onClick={onOpenJoinClassModal}
                      className="rounded-xl border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-medium text-white cursor-pointer"
                    >
                      {t(lang, 'joinWithCodeShort')}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                  {filteredClasses.map((cls, index) => {
                    const theme = getNatureTheme(cls.natureTheme);
                    const stats = computeClassStats(cls, activeProfile.id);
                    const isOwner = cls.creatorId === activeProfile.id;

                    return (
                      <motion.article
                        key={cls.id}
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35, delay: index * 0.04 }}
                        className="glass-panel group flex flex-col overflow-hidden rounded-3xl transition-transform duration-200 hover:-translate-y-1"
                      >
                        {/* Nature Photo Banner */}
                        <button
                          type="button"
                          onClick={() => {
                            onSelectClass(cls.id);
                            setClassTab('stream');
                          }}
                          className="relative aspect-16/9 w-full overflow-hidden text-left cursor-pointer"
                        >
                          <NatureImage
                            src={theme.image}
                            alt={cls.title}
                            className="h-full w-full group-hover:scale-105 transition-transform duration-500"
                            scrimClass="from-slate-950/90 via-slate-950/35 to-transparent"
                          />
                          <div className="absolute inset-x-0 bottom-0 p-5">
                            <div className="text-xs font-medium text-white/80">
                              {cls.subject} · {cls.code}
                            </div>
                            <h2 className="mt-1 line-clamp-1 text-lg font-semibold text-white">
                              {cls.title}
                            </h2>
                          </div>
                        </button>

                        {/* Body & Actions */}
                        <div className="flex flex-1 flex-col justify-between p-5">
                          <div>
                            <p className="line-clamp-2 text-xs leading-relaxed text-white/75">
                              {cls.description || cls.section}
                            </p>
                            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/70 tabular-nums">
                              <span>
                                {isOwner ? t(lang, 'organizerRole') : t(lang, 'participantRole')}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>
                                {stats.pendingCount}{' '}
                                {stats.pendingCount === 1
                                  ? t(lang, 'pendingTaskSingular')
                                  : t(lang, 'pendingTasksCount')}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>
                                {stats.memberCount}{' '}
                                {stats.memberCount === 1
                                  ? t(lang, 'memberSingular')
                                  : t(lang, 'membersCount')}
                              </span>
                            </div>
                          </div>

                          <div className="mt-5 flex items-center justify-between gap-2 border-t border-white/12 pt-4">
                            <button
                              type="button"
                              onClick={() => {
                                onSelectClass(cls.id);
                                setClassTab('stream');
                              }}
                              className="rounded-xl bg-white px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-white/90 whitespace-nowrap cursor-pointer"
                            >
                              {t(lang, 'openClass')}
                            </button>

                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => onOpenSyncModal(cls.id)}
                                aria-label={`${t(lang, 'syncHubBtn')} ${cls.title}`}
                                className="rounded-xl border border-white/20 bg-white/10 p-2 text-white/85 hover:bg-white/20 cursor-pointer"
                              >
                                <Share2 className="h-4 w-4" />
                              </button>
                              {confirmDeleteId === cls.id ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDeleteClass(cls.id);
                                    setConfirmDeleteId(null);
                                  }}
                                  className="rounded-xl border border-red-400/50 bg-red-500/30 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-red-500/50 whitespace-nowrap cursor-pointer"
                                >
                                  {t(lang, 'delete')}
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(cls.id)}
                                  aria-label={`${t(lang, 'delete')} ${cls.title}`}
                                  className="rounded-xl border border-white/20 bg-white/10 p-2 text-white/75 hover:bg-red-500/25 hover:text-white cursor-pointer"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </motion.article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* VIEW 2: INTERACTIVE MONTHLY CALENDAR & DEADLINES */}
          {activeProfile && !selectedClass && section === 'upcoming' && (
            <CalendarView
              lang={lang}
              classes={classes}
              activeProfileId={activeProfile.id}
              onOpenItem={(clsId, cwId) => {
                onSelectClass(clsId);
                setClassTab('classwork');
                setActiveCwId(cwId);
              }}
            />
          )}

          {/* VIEW 3: INSIDE SELECTED CLASSROOM */}
          {selectedClass && activeProfile && (
            <div className="space-y-6">
              {/* Classroom Hero Banner */}
              <div className="relative overflow-hidden rounded-3xl border border-white/20">
                <div className="aspect-[21/7] min-h-[190px] w-full">
                  <NatureImage
                    src={getNatureTheme(selectedClass.natureTheme).image}
                    alt={selectedClass.title}
                    className="h-full w-full"
                    scrimClass="from-slate-950/90 via-slate-950/50 to-slate-950/30"
                  />
                </div>
                <div className="absolute inset-0 flex flex-col justify-between p-6 md:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs font-medium text-white/85">
                      {selectedClass.subject}
                      {selectedClass.section ? ` · ${selectedClass.section}` : ''} ·{' '}
                      {selectedClass.creatorName}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => copyShortCode(selectedClass.code)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-slate-950/50 px-3 py-1.5 font-mono text-xs font-semibold text-white backdrop-blur-md hover:bg-slate-950/75 cursor-pointer"
                      >
                        {copiedCodeId === selectedClass.code ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        <span>{selectedClass.code}</span>
                      </button>

                      {isOrganizer && (
                        <button
                          type="button"
                          onClick={() => onOpenEditClassModal(selectedClass.id)}
                          aria-label={t(lang, 'editClassBtn')}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-slate-950/50 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md hover:bg-slate-950/75 cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>{t(lang, 'editClassBtn')}</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => onOpenSyncModal(selectedClass.id)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-white/90 cursor-pointer"
                      >
                        <Share2 className="h-3.5 w-3.5" />
                        <span>{t(lang, 'syncHubBtn')}</span>
                      </button>
                    </div>
                  </div>

                  <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-white md:text-3xl">
                      {selectedClass.title}
                    </h1>
                    {selectedClass.description && (
                      <p className="mt-1.5 max-w-3xl text-xs text-white/80 md:text-sm">
                        {selectedClass.description}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Classroom Sub-Tabs */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div
                  role="tablist"
                  className="inline-flex flex-wrap gap-1 rounded-2xl border border-white/15 bg-white/8 p-1 backdrop-blur-md"
                >
                  {(
                    [
                      ['stream', t(lang, 'tabStream')],
                      ['classwork', t(lang, 'tabClasswork')],
                      ['flashcards', t(lang, 'tabFlashcards')],
                      ['grades', t(lang, 'tabGrades')],
                      ['people', t(lang, 'tabPeople')],
                    ] as [ClassTab, string][]
                  ).map(([tabId, label]) => (
                    <button
                      key={tabId}
                      role="tab"
                      aria-selected={classTab === tabId}
                      type="button"
                      onClick={() => setClassTab(tabId)}
                      className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        classTab === tabId
                          ? 'bg-white text-slate-950 shadow-sm'
                          : 'text-white/80 hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {isOrganizer && (
                  <button
                    type="button"
                    onClick={() => setShowCreateCw(true)}
                    className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-slate-950 shadow-lg hover:bg-white/90 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>{t(lang, 'newClassworkBtn')}</span>
                  </button>
                )}
              </div>

              {/* TAB: STREAM */}
              {classTab === 'stream' && (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <div className="space-y-5 lg:col-span-8">
                    <form onSubmit={handlePostAnnouncement} className="glass-panel rounded-3xl p-5">
                      <input
                        type="text"
                        value={annTitle}
                        onChange={(e) => setAnnTitle(e.target.value)}
                        placeholder={t(lang, 'announceTitlePlaceholder')}
                        className="glass-input mb-2.5 w-full rounded-xl px-3.5 py-2 text-sm font-medium"
                      />
                      <textarea
                        rows={2}
                        value={annContent}
                        onChange={(e) => setAnnContent(e.target.value)}
                        placeholder={t(lang, 'announcePlaceholder')}
                        className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                      />
                      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <input
                          type="text"
                          value={annAttachLabel}
                          onChange={(e) => setAnnAttachLabel(e.target.value)}
                          placeholder={t(lang, 'attachmentLabelPlaceholder')}
                          className="glass-input rounded-xl px-3 py-1.5 text-xs"
                        />
                        <input
                          type="url"
                          value={annAttachUrl}
                          onChange={(e) => setAnnAttachUrl(e.target.value)}
                          placeholder={t(lang, 'attachmentUrlPlaceholder')}
                          className="glass-input rounded-xl px-3 py-1.5 text-xs"
                        />
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                        <label className="inline-flex items-center gap-2 text-xs text-white/80 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={annPinned}
                            onChange={(e) => setAnnPinned(e.target.checked)}
                            className="rounded border-white/30"
                          />
                          <Pin className="h-3.5 w-3.5" />
                          <span>{t(lang, 'pinNotice')}</span>
                        </label>
                        <button
                          type="submit"
                          className="rounded-xl bg-white px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-white/90 cursor-pointer"
                        >
                          {t(lang, 'publishBtn')}
                        </button>
                      </div>
                    </form>

                    {selectedClass.announcements.length === 0 ? (
                      <div className="glass-panel rounded-3xl p-8 text-center text-sm text-white/70">
                        {t(lang, 'noAnnouncementsYet')}
                      </div>
                    ) : (
                      [...selectedClass.announcements]
                        .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)))
                        .map((ann) => (
                          <article key={ann.id} className="glass-panel rounded-3xl p-6">
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <div className="text-xs text-white/70">
                                  {ann.authorName} · {formatShortDate(ann.createdAt, lang)}
                                  {ann.pinned ? ` · ${t(lang, 'pinnedLabel')}` : ''}
                                </div>
                                {ann.title && (
                                  <h3 className="mt-1 text-base font-semibold text-white">
                                    {ann.title}
                                  </h3>
                                )}
                              </div>
                              {ann.pinned && (
                                <Pin className="h-4 w-4 text-white/80" aria-hidden="true" />
                              )}
                            </div>

                            <p className="mt-2.5 whitespace-pre-wrap text-sm leading-relaxed text-white/88">
                              {ann.content}
                            </p>

                            {ann.attachmentUrl && (
                              <a
                                href={ann.attachmentUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-3 inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-medium text-white hover:bg-white/20"
                              >
                                <Link2 className="h-3.5 w-3.5" />
                                <span>{ann.attachmentLabel || ann.attachmentUrl}</span>
                              </a>
                            )}

                            {/* Comments */}
                            <div className="mt-4 border-t border-white/12 pt-3">
                              {ann.comments.length > 0 && (
                                <div className="mb-3 space-y-2">
                                  {ann.comments.map((c) => (
                                    <div
                                      key={c.id}
                                      className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs"
                                    >
                                      <span className="font-semibold text-white">
                                        {c.authorName}:{' '}
                                      </span>
                                      <span className="text-white/85">{c.content}</span>
                                    </div>
                                  ))}
                                </div>
                              )}

                              <div className="flex gap-2">
                                <input
                                  type="text"
                                  value={annCommentsDraft[ann.id] || ''}
                                  onChange={(e) =>
                                    setAnnCommentsDraft({
                                      ...annCommentsDraft,
                                      [ann.id]: e.target.value,
                                    })
                                  }
                                  placeholder={t(lang, 'addCommentPlaceholder')}
                                  className="glass-input flex-1 rounded-xl px-3 py-1.5 text-xs"
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    const txt = (annCommentsDraft[ann.id] || '').trim();
                                    if (!txt) return;
                                    onAddAnnouncementComment(selectedClass.id, ann.id, txt);
                                    setAnnCommentsDraft({ ...annCommentsDraft, [ann.id]: '' });
                                  }}
                                  className="rounded-xl border border-white/20 bg-white/12 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/22 cursor-pointer"
                                >
                                  {t(lang, 'sendBtn')}
                                </button>
                              </div>
                            </div>
                          </article>
                        ))
                    )}
                  </div>

                  {/* Right Rail */}
                  <div className="space-y-5 lg:col-span-4">
                    <div className="glass-panel rounded-3xl p-5">
                      <h3 className="text-sm font-semibold text-white">
                        {t(lang, 'upcomingBoxTitle')}
                      </h3>
                      <div className="mt-3 space-y-2">
                        {selectedClass.classwork.length === 0 ? (
                          <p className="text-xs text-white/65">{t(lang, 'noUpcoming')}</p>
                        ) : (
                          selectedClass.classwork.slice(0, 4).map((cw) => (
                            <button
                              key={cw.id}
                              type="button"
                              onClick={() => setActiveCwId(cw.id)}
                              className="flex w-full items-center justify-between gap-2 rounded-xl border border-white/12 bg-white/6 px-3 py-2 text-left text-xs hover:bg-white/14 cursor-pointer"
                            >
                              <span className="truncate font-medium text-white">{cw.title}</span>
                              <span className="shrink-0 text-white/65 tabular-nums">
                                {formatShortDate(cw.dueDate, lang)}
                              </span>
                            </button>
                          ))
                        )}
                      </div>
                    </div>

                    <div className="glass-panel rounded-3xl p-5">
                      <FocusNatureBar
                        lang={lang}
                        classId={selectedClass.id}
                        noteContent={notes[selectedClass.id]?.content || ''}
                        onUpdateNote={onUpdateNote}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB: CLASSWORK */}
              {classTab === 'classwork' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap gap-1.5 rounded-2xl border border-white/15 bg-white/8 p-1.5 w-fit">
                    {(
                      [
                        ['all', t(lang, 'typeAll')],
                        ['assignment', t(lang, 'typeAssignment')],
                        ['quiz', t(lang, 'typeQuiz')],
                        ['project', t(lang, 'typeProject')],
                        ['question', t(lang, 'typeQuestion')],
                        ['exam', t(lang, 'typeExam')],
                        ['material', t(lang, 'typeMaterial')],
                      ] as [ClassworkType | 'all', string][]
                    ).map(([fid, label]) => (
                      <button
                        key={fid}
                        type="button"
                        onClick={() => setCwFilter(fid)}
                        className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                          cwFilter === fid
                            ? 'bg-white text-slate-950'
                            : 'text-white/80 hover:text-white'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  {selectedClass.classwork.length === 0 ? (
                    <div className="glass-panel rounded-3xl p-10 text-center">
                      <p className="text-sm text-white/75">{t(lang, 'noClassworkYet')}</p>
                      {isOrganizer && (
                        <button
                          type="button"
                          onClick={() => setShowCreateCw(true)}
                          className="mt-4 rounded-xl bg-white px-5 py-2.5 text-xs font-semibold text-slate-950 cursor-pointer"
                        >
                          {t(lang, 'newClassworkBtn')}
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {selectedClass.classwork
                        .filter((cw) => cwFilter === 'all' || cw.type === cwFilter)
                        .map((cw) => {
                          const sub = selectedClass.submissions.find(
                            (s) => s.classworkId === cw.id && s.profileId === activeProfile.id
                          );
                          return (
                            <button
                              key={cw.id}
                              type="button"
                              onClick={() => setActiveCwId(cw.id)}
                              className="glass-panel glass-surface-hover flex w-full flex-wrap items-center justify-between gap-4 rounded-2xl p-5 text-left cursor-pointer"
                            >
                              <div className="flex min-w-0 items-center gap-4">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/12">
                                  {renderTypeIcon(cw.type)}
                                </div>
                                <div className="min-w-0">
                                  <div className="text-xs text-white/70">
                                    {renderTypeLabel(cw.type)} · {cw.topic} ·{' '}
                                    {formatShortDate(cw.dueDate, lang)}
                                  </div>
                                  <h3 className="mt-0.5 truncate text-base font-semibold text-white">
                                    {cw.title}
                                  </h3>
                                </div>
                              </div>

                              <div className="flex items-center gap-4 shrink-0 text-xs tabular-nums">
                                {cw.maxPoints > 0 && (
                                  <span className="text-white/75">
                                    {cw.maxPoints} {t(lang, 'pointsLabel')}
                                  </span>
                                )}
                                <span className="rounded-xl border border-white/25 bg-white/12 px-3 py-1.5 font-semibold text-white">
                                  {sub?.status === 'graded'
                                    ? `${sub.score}/${cw.maxPoints}`
                                    : sub?.status === 'turned_in'
                                    ? t(lang, 'statusTurnedIn')
                                    : t(lang, 'openActivity')}
                                </span>
                              </div>
                            </button>
                          );
                        })}
                    </div>
                  )}
                </div>
              )}

              {/* TAB: FLASHCARDS */}
              {classTab === 'flashcards' && (
                <FlashcardsPanel
                  lang={lang}
                  flashcards={selectedClass.flashcards || []}
                  isOrganizer={isOrganizer}
                  onAddFlashcard={(front, back) =>
                    onAddFlashcard(selectedClass.id, front, back)
                  }
                  onDeleteFlashcard={(cardId) =>
                    onDeleteFlashcard(selectedClass.id, cardId)
                  }
                />
              )}

              {/* TAB: GRADES & RUBRICS */}
              {classTab === 'grades' && (
                <GradebookView
                  lang={lang}
                  classroom={selectedClass}
                  isOrganizer={isOrganizer}
                  onGradeSubmission={(cwId, profId, score, fb) =>
                    onGradeSubmission(selectedClass.id, cwId, profId, score, fb)
                  }
                />
              )}

              {/* TAB: PEOPLE & SYNC */}
              {classTab === 'people' && (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <div className="glass-panel rounded-3xl p-6 lg:col-span-7">
                    <h2 className="text-base font-semibold text-white">
                      {t(lang, 'organizersHeading')}
                    </h2>
                    <div className="mt-3 space-y-2.5">
                      {selectedClass.members
                        .filter((m) => m.isOrganizer)
                        .map((m) => (
                          <div
                            key={m.profileId}
                            className="flex items-center justify-between rounded-2xl border border-white/15 bg-white/8 px-4 py-3"
                          >
                            <div>
                              <div className="text-sm font-semibold text-white">{m.name}</div>
                              <div className="text-xs text-white/70">{m.roleLabel}</div>
                            </div>
                            <span className="text-xs text-white/70">
                              {t(lang, 'organizerRole')}
                            </span>
                          </div>
                        ))}
                    </div>

                    <h2 className="mt-7 text-base font-semibold text-white">
                      {t(lang, 'participantsHeading')}
                    </h2>
                    <div className="mt-3 space-y-2.5">
                      {selectedClass.members.filter((m) => !m.isOrganizer).length === 0 ? (
                        <p className="text-xs text-white/65">
                          {lang === 'ca'
                            ? 'Comparteix el codi universal perquè s’hi uneixin participants.'
                            : 'Share the universal code to invite participants.'}
                        </p>
                      ) : (
                        selectedClass.members
                          .filter((m) => !m.isOrganizer)
                          .map((m) => (
                            <div
                              key={m.profileId}
                              className="flex items-center justify-between rounded-2xl border border-white/15 bg-white/8 px-4 py-3"
                            >
                              <div>
                                <div className="text-sm font-semibold text-white">{m.name}</div>
                                <div className="text-xs text-white/70">{m.roleLabel}</div>
                              </div>
                              <span className="text-xs text-white/70">
                                {t(lang, 'participantRole')}
                              </span>
                            </div>
                          ))
                      )}
                    </div>
                  </div>

                  <div className="glass-panel flex flex-col justify-between rounded-3xl p-6 lg:col-span-5">
                    <div>
                      <h2 className="text-base font-semibold text-white">
                        {t(lang, 'syncModalTitle')}
                      </h2>
                      <p className="mt-2 text-sm text-white/75">{t(lang, 'syncModalDesc')}</p>
                      <div className="mt-4 rounded-2xl border border-white/15 bg-white/8 p-4">
                        <div className="text-xs text-white/70">{t(lang, 'shortCodeTitle')}</div>
                        <div className="mt-1 font-mono text-2xl font-semibold text-white">
                          {selectedClass.code}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenSyncModal(selectedClass.id)}
                      className="mt-6 w-full rounded-xl bg-white px-5 py-3 text-xs font-semibold text-slate-950 hover:bg-white/90 cursor-pointer"
                    >
                      {t(lang, 'syncHubBtn')}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Create Classwork Modal */}
      {showCreateCw && selectedClass && (
        <ClassworkCreateModal
          lang={lang}
          onClose={() => setShowCreateCw(false)}
          onCreate={(item) => onCreateClasswork(selectedClass.id, item)}
        />
      )}

      {/* Classwork Detail / Runner / Grader Modal */}
      {activeClasswork && selectedClass && activeProfile && (
        <ClassworkDetailModal
          lang={lang}
          classCode={selectedClass.code}
          item={activeClasswork}
          activeProfile={activeProfile}
          isOrganizer={isOrganizer}
          submissions={selectedClass.submissions}
          onClose={() => setActiveCwId(null)}
          onSaveSubmission={(sub) => onSaveSubmission(selectedClass.id, sub)}
          onGradeSubmission={(cwId, profId, score, fb, rubricSel) =>
            onGradeSubmission(selectedClass.id, cwId, profId, score, fb, rubricSel)
          }
          onAddComment={(cwId, content) =>
            onAddClassworkComment(selectedClass.id, cwId, content)
          }
        />
      )}
    </div>
  );
}
