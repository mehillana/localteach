import { useEffect, useState } from 'react';
import {
  Classroom,
  ClassworkItem,
  Language,
  NatureThemeId,
  Profile,
  StudyNote,
} from './types/classroom';
import { t } from './i18n/translations';
import {
  buildBackupPayload,
  loadActiveProfileId,
  loadAmbientTheme,
  loadClasses,
  loadLanguage,
  loadNotes,
  loadProfiles,
  parseBackupPayload,
  saveActiveProfileId,
  saveAmbientTheme,
  saveClasses,
  saveLanguage,
  saveNotes,
  saveProfiles,
} from './utils/storage';
import {
  decodeClassShareCode,
  decodeSubmissionCode,
  generateClassCode,
  mergeClassSnapshot,
} from './utils/syncCodec';
import { LandingPage } from './components/LandingPage';
import { WorkspaceView } from './components/WorkspaceView';
import { ProfileManagerModal } from './components/ProfileManagerModal';
import { CreateOrJoinClassModal } from './components/CreateOrJoinClassModal';
import { UniversalSyncModal } from './components/UniversalSyncModal';

export default function App() {
  const [profiles, setProfiles] = useState<Profile[]>(() => loadProfiles());
  const [activeProfileId, setActiveProfileId] = useState<string | null>(() =>
    loadActiveProfileId(loadProfiles())
  );
  const [classes, setClasses] = useState<Classroom[]>(() => loadClasses());
  const [notes, setNotes] = useState<Record<string, StudyNote>>(() => loadNotes());
  const [lang, setLang] = useState<Language>(() => loadLanguage());
  const [ambientTheme, setAmbientTheme] = useState<NatureThemeId>(() => loadAmbientTheme());

  const [view, setView] = useState<'landing' | 'workspace'>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1' || window.location.hash.includes('join=')) {
      return 'workspace';
    }
    return 'landing';
  });
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);

  const [showProfileModal, setShowProfileModal] = useState(false);
  const [classModalState, setClassModalState] = useState<{
    mode: 'create' | 'join' | 'edit';
    classId?: string;
  } | null>(null);
  const [syncModalClassId, setSyncModalClassId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const activeProfile: Profile | null =
    profiles.find((p) => p.id === activeProfileId) || profiles[0] || null;

  function showToast(msg: string) {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 3200);
  }

  // Persist to localStorage
  useEffect(() => saveProfiles(profiles), [profiles]);
  useEffect(() => saveActiveProfileId(activeProfileId), [activeProfileId]);
  useEffect(() => saveClasses(classes), [classes]);
  useEffect(() => saveNotes(notes), [notes]);
  useEffect(() => saveLanguage(lang), [lang]);
  useEffect(() => saveAmbientTheme(ambientTheme), [ambientTheme]);

  // Handle universal #join=LT1:... deep link on page load or hashchange
  useEffect(() => {
    function processHashJoin() {
      const hash = window.location.hash;
      if (!hash || !hash.includes('join=')) return;
      const decoded = decodeClassShareCode(hash);
      if (decoded) {
        upsertAndJoinClass(decoded);
        setView('workspace');
        setSelectedClassId(decoded.id);
        showToast(t(lang, 'joinedSuccess'));
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    }
    processHashJoin();
    window.addEventListener('hashchange', processHashJoin);
    return () => window.removeEventListener('hashchange', processHashJoin);
  }, [activeProfile?.id, lang]);

  function upsertAndJoinClass(incoming: Classroom) {
    setClasses((prev) => {
      const existingIdx = prev.findIndex(
        (c) => c.id === incoming.id || c.code.toUpperCase() === incoming.code.toUpperCase()
      );
      if (existingIdx >= 0) {
        const merged = mergeClassSnapshot(prev[existingIdx], incoming);
        if (activeProfile) {
          const hasMember = merged.members.some((m) => m.profileId === activeProfile.id);
          if (!hasMember) {
            merged.members = [
              ...merged.members,
              {
                profileId: activeProfile.id,
                name: activeProfile.name,
                roleLabel: activeProfile.roleLabel,
                joinedAt: new Date().toISOString(),
                isOrganizer: merged.creatorId === activeProfile.id,
              },
            ];
          }
        }
        return prev.map((c, idx) => (idx === existingIdx ? merged : c));
      }

      const withMember: Classroom = {
        ...incoming,
        members:
          activeProfile && !incoming.members.some((m) => m.profileId === activeProfile.id)
            ? [
                ...incoming.members,
                {
                  profileId: activeProfile.id,
                  name: activeProfile.name,
                  roleLabel: activeProfile.roleLabel,
                  joinedAt: new Date().toISOString(),
                  isOrganizer: incoming.creatorId === activeProfile.id,
                },
              ]
            : incoming.members,
      };
      return [withMember, ...prev];
    });
  }

  function handleJoinByInput(rawInput: string): { ok: boolean; message: string } {
    const trimmed = rawInput.trim();
    if (!trimmed) {
      return { ok: false, message: t(lang, 'invalidJoinCode') };
    }

    // 1. Check LT1:... universal token or #join URL
    const decoded = decodeClassShareCode(trimmed);
    if (decoded) {
      upsertAndJoinClass(decoded);
      setSelectedClassId(decoded.id);
      setView('workspace');
      showToast(t(lang, 'joinedSuccess'));
      return { ok: true, message: t(lang, 'joinedSuccess') };
    }

    // 2. Check JSON file content (.localteach.json)
    if (trimmed.startsWith('{')) {
      try {
        const parsed = JSON.parse(trimmed) as Partial<Classroom>;
        if (parsed && parsed.id && parsed.code && parsed.title && Array.isArray(parsed.classwork)) {
          upsertAndJoinClass(parsed as Classroom);
          setSelectedClassId(parsed.id);
          setView('workspace');
          showToast(t(lang, 'joinedSuccess'));
          return { ok: true, message: t(lang, 'joinedSuccess') };
        }
      } catch {
        // Fall through
      }
    }

    // 3. Check existing local class codes (for switching profile into an already synced local class)
    const upper = trimmed.toUpperCase();
    const existing = classes.find((c) => c.code.toUpperCase() === upper);
    if (existing) {
      upsertAndJoinClass(existing);
      setSelectedClassId(existing.id);
      setView('workspace');
      showToast(t(lang, 'joinedSuccess'));
      return { ok: true, message: t(lang, 'joinedSuccess') };
    }

    return { ok: false, message: t(lang, 'invalidJoinCode') };
  }

  function handleCreateClass(data: {
    title: string;
    subject: string;
    section: string;
    description: string;
    natureTheme: NatureThemeId;
  }) {
    if (!activeProfile) {
      setShowProfileModal(true);
      return;
    }
    const now = new Date().toISOString();
    const newClass: Classroom = {
      id: `cls-${Date.now()}`,
      code: generateClassCode(`${data.title}-${Date.now()}`),
      title: data.title,
      subject: data.subject,
      section: data.section,
      description: data.description,
      natureTheme: data.natureTheme,
      creatorId: activeProfile.id,
      creatorName: activeProfile.name,
      createdAt: now,
      updatedAt: now,
      announcements: [],
      classwork: [],
      flashcards: [],
      submissions: [],
      members: [
        {
          profileId: activeProfile.id,
          name: activeProfile.name,
          roleLabel: activeProfile.roleLabel,
          joinedAt: now,
          isOrganizer: true,
        },
      ],
    };
    setClasses((prev) => [newClass, ...prev]);
    setSelectedClassId(newClass.id);
    setView('workspace');
  }

  function handleUpdateClass(
    classId: string,
    data: {
      title: string;
      subject: string;
      section: string;
      description: string;
      natureTheme: NatureThemeId;
    }
  ) {
    setClasses((prev) =>
      prev.map((c) =>
        c.id === classId
          ? {
              ...c,
              ...data,
              updatedAt: new Date().toISOString(),
            }
          : c
      )
    );
  }

  function handleExportBackup() {
    const payload = buildBackupPayload(
      profiles,
      activeProfileId,
      classes,
      notes,
      lang,
      ambientTheme
    );
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `localteach-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleImportBackup(jsonText: string): boolean {
    const parsed = parseBackupPayload(jsonText);
    if (!parsed) return false;
    setProfiles(parsed.profiles);
    setActiveProfileId(parsed.activeProfileId || parsed.profiles[0]?.id || null);
    setClasses(parsed.classes);
    setNotes(parsed.notes);
    setLang(parsed.language);
    setAmbientTheme(parsed.ambientTheme);
    return true;
  }

  function handleImportSubmissionToken(
    classId: string,
    rawToken: string
  ): { ok: boolean; message: string } {
    const cls = classes.find((c) => c.id === classId);
    const decoded = decodeSubmissionCode(rawToken);
    if (!cls || !decoded || decoded.classCode.toUpperCase() !== cls.code.toUpperCase()) {
      return { ok: false, message: t(lang, 'submissionInvalid') };
    }

    setClasses((prev) =>
      prev.map((c) => {
        if (c.id !== classId) return c;
        const sub = decoded.submission;
        const existsIdx = c.submissions.findIndex(
          (s) => s.classworkId === sub.classworkId && s.profileId === sub.profileId
        );
        const nextSubs =
          existsIdx >= 0
            ? c.submissions.map((s, idx) => (idx === existsIdx ? sub : s))
            : [...c.submissions, sub];

        const hasMember = c.members.some((m) => m.profileId === sub.profileId);
        const nextMembers = hasMember
          ? c.members
          : [
              ...c.members,
              {
                profileId: sub.profileId,
                name: sub.profileName,
                roleLabel: t(lang, 'participantRole'),
                joinedAt: new Date().toISOString(),
                isOrganizer: false,
              },
            ];

        return { ...c, submissions: nextSubs, members: nextMembers };
      })
    );
    return { ok: true, message: t(lang, 'submissionImported') };
  }

  const syncClass = classes.find((c) => c.id === syncModalClassId) || null;
  const editingClass =
    classModalState?.mode === 'edit' && classModalState.classId
      ? classes.find((c) => c.id === classModalState.classId) || null
      : null;

  return (
    <>
      {view === 'landing' ? (
        <LandingPage
          lang={lang}
          onChangeLang={setLang}
          ambientTheme={ambientTheme}
          onChangeTheme={setAmbientTheme}
          profiles={profiles}
          activeProfile={activeProfile}
          onSelectProfileAndEnter={(id) => {
            setActiveProfileId(id);
            setView('workspace');
          }}
          onOpenWorkspace={() => setView('workspace')}
          onOpenProfileModal={() => setShowProfileModal(true)}
          onOpenJoinModal={() => setClassModalState({ mode: 'join' })}
        />
      ) : (
        <WorkspaceView
          lang={lang}
          onChangeLang={setLang}
          ambientTheme={ambientTheme}
          onChangeTheme={setAmbientTheme}
          profiles={profiles}
          activeProfile={activeProfile}
          classes={classes}
          notes={notes}
          selectedClassId={selectedClassId}
          onSelectClass={setSelectedClassId}
          onBackToLanding={() => setView('landing')}
          onOpenProfileModal={() => setShowProfileModal(true)}
          onOpenCreateClassModal={() => setClassModalState({ mode: 'create' })}
          onOpenEditClassModal={(classId) =>
            setClassModalState({ mode: 'edit', classId })
          }
          onOpenJoinClassModal={() => setClassModalState({ mode: 'join' })}
          onOpenSyncModal={(id) => setSyncModalClassId(id)}
          onDeleteClass={(classId) => {
            setClasses((prev) => prev.filter((c) => c.id !== classId));
            if (selectedClassId === classId) setSelectedClassId(null);
          }}
          onAddAnnouncement={(classId, payload) => {
            if (!activeProfile) return;
            setClasses((prev) =>
              prev.map((c) =>
                c.id === classId
                  ? {
                      ...c,
                      updatedAt: new Date().toISOString(),
                      announcements: [
                        {
                          id: `ann-${Date.now()}`,
                          authorId: activeProfile.id,
                          authorName: activeProfile.name,
                          ...payload,
                          createdAt: new Date().toISOString(),
                          comments: [],
                        },
                        ...c.announcements,
                      ],
                    }
                  : c
              )
            );
          }}
          onAddAnnouncementComment={(classId, announcementId, content) => {
            if (!activeProfile) return;
            setClasses((prev) =>
              prev.map((c) =>
                c.id === classId
                  ? {
                      ...c,
                      announcements: c.announcements.map((a) =>
                        a.id === announcementId
                          ? {
                              ...a,
                              comments: [
                                ...a.comments,
                                {
                                  id: `cm-${Date.now()}`,
                                  authorId: activeProfile.id,
                                  authorName: activeProfile.name,
                                  content,
                                  createdAt: new Date().toISOString(),
                                },
                              ],
                            }
                          : a
                      ),
                    }
                  : c
              )
            );
          }}
          onCreateClasswork={(classId, item: Omit<ClassworkItem, 'id' | 'createdAt' | 'comments'>) => {
            setClasses((prev) =>
              prev.map((c) =>
                c.id === classId
                  ? {
                      ...c,
                      updatedAt: new Date().toISOString(),
                      classwork: [
                        {
                          ...item,
                          id: `cw-${Date.now()}`,
                          createdAt: new Date().toISOString(),
                          comments: [],
                        },
                        ...c.classwork,
                      ],
                    }
                  : c
              )
            );
          }}
          onSaveSubmission={(classId, submission) => {
            setClasses((prev) =>
              prev.map((c) => {
                if (c.id !== classId) return c;
                const exists = c.submissions.some(
                  (s) =>
                    s.classworkId === submission.classworkId &&
                    s.profileId === submission.profileId
                );
                const nextSubs = exists
                  ? c.submissions.map((s) =>
                      s.classworkId === submission.classworkId &&
                      s.profileId === submission.profileId
                        ? submission
                        : s
                    )
                  : [...c.submissions, submission];
                return { ...c, submissions: nextSubs };
              })
            );
          }}
          onGradeSubmission={(classId, cwId, profileId, score, feedback, rubricSelections) => {
            setClasses((prev) =>
              prev.map((c) => {
                if (c.id !== classId) return c;
                const exists = c.submissions.some(
                  (s) => s.classworkId === cwId && s.profileId === profileId
                );
                if (exists) {
                  return {
                    ...c,
                    submissions: c.submissions.map((s) =>
                      s.classworkId === cwId && s.profileId === profileId
                        ? {
                            ...s,
                            status: 'graded',
                            score,
                            feedback,
                            rubricSelections: rubricSelections || s.rubricSelections,
                            gradedAt: new Date().toISOString(),
                          }
                        : s
                    ),
                  };
                }
                const member = c.members.find((m) => m.profileId === profileId);
                return {
                  ...c,
                  submissions: [
                    ...c.submissions,
                    {
                      id: `sub-${Date.now()}`,
                      classworkId: cwId,
                      profileId,
                      profileName: member?.name || 'Participant',
                      status: 'graded',
                      score,
                      feedback,
                      rubricSelections,
                      gradedAt: new Date().toISOString(),
                    },
                  ],
                };
              })
            );
          }}
          onAddClassworkComment={(classId, cwId, content) => {
            if (!activeProfile) return;
            setClasses((prev) =>
              prev.map((c) =>
                c.id === classId
                  ? {
                      ...c,
                      classwork: c.classwork.map((cw) =>
                        cw.id === cwId
                          ? {
                              ...cw,
                              comments: [
                                ...cw.comments,
                                {
                                  id: `cm-${Date.now()}`,
                                  authorId: activeProfile.id,
                                  authorName: activeProfile.name,
                                  content,
                                  createdAt: new Date().toISOString(),
                                },
                              ],
                            }
                          : cw
                      ),
                    }
                  : c
              )
            );
          }}
          onAddFlashcard={(classId, front, back) => {
            setClasses((prev) =>
              prev.map((c) =>
                c.id === classId
                  ? {
                      ...c,
                      updatedAt: new Date().toISOString(),
                      flashcards: [
                        ...(c.flashcards || []),
                        { id: `fc-${Date.now()}`, front, back },
                      ],
                    }
                  : c
              )
            );
          }}
          onDeleteFlashcard={(classId, cardId) => {
            setClasses((prev) =>
              prev.map((c) =>
                c.id === classId
                  ? {
                      ...c,
                      flashcards: (c.flashcards || []).filter((f) => f.id !== cardId),
                    }
                  : c
              )
            );
          }}
          onUpdateNote={(classId, content) => {
            setNotes((prev) => ({
              ...prev,
              [classId]: {
                classId,
                content,
                updatedAt: new Date().toISOString(),
              },
            }));
          }}
        />
      )}

      {/* Modals */}
      {showProfileModal && (
        <ProfileManagerModal
          lang={lang}
          profiles={profiles}
          activeProfileId={activeProfile?.id || null}
          onClose={() => setShowProfileModal(false)}
          onSelectProfile={(id) => {
            setActiveProfileId(id);
            setView('workspace');
          }}
          onCreateProfile={(data) => {
            const newProfile: Profile = {
              ...data,
              id: `prof-${Date.now()}`,
              createdAt: new Date().toISOString(),
            };
            setProfiles((prev) => [...prev, newProfile]);
            setActiveProfileId(newProfile.id);
            setView('workspace');
          }}
          onUpdateProfile={(id, data) => {
            setProfiles((prev) =>
              prev.map((p) => (p.id === id ? { ...p, ...data } : p))
            );
          }}
          onDeleteProfile={(id) => {
            const remaining = profiles.filter((p) => p.id !== id);
            setProfiles(remaining);
            if (activeProfileId === id) {
              setActiveProfileId(remaining[0]?.id || null);
            }
          }}
          onExportBackup={handleExportBackup}
          onImportBackup={handleImportBackup}
        />
      )}

      {classModalState && (
        <CreateOrJoinClassModal
          lang={lang}
          initialMode={classModalState.mode}
          editingClass={editingClass}
          onClose={() => setClassModalState(null)}
          onCreateClass={handleCreateClass}
          onUpdateClass={handleUpdateClass}
          onJoinByInput={handleJoinByInput}
        />
      )}

      {syncClass && (
        <UniversalSyncModal
          lang={lang}
          classroom={syncClass}
          onClose={() => setSyncModalClassId(null)}
          onImportSubmissionCode={(token) =>
            handleImportSubmissionToken(syncClass.id, token)
          }
        />
      )}

      {/* Subtle Toast Notification */}
      {toastMsg && (
        <div
          role="status"
          className="glass-panel fixed bottom-5 right-5 z-50 rounded-2xl border border-white/30 px-5 py-3 text-xs font-semibold text-white shadow-2xl"
        >
          {toastMsg}
        </div>
      )}
    </>
  );
}
