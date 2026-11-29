import { ChangeEvent, FormEvent, useState } from 'react';
import { motion } from 'motion/react';
import { Check, Download, Plus, Trash2, Upload, X } from 'lucide-react';
import { Language, Profile, ProfileEmblem } from '../types/classroom';
import { t } from '../i18n/translations';
import { validateProfileInput } from '../utils/classroomLogic';
import { ProfileEmblemIcon } from './ProfileEmblemIcon';

interface ProfileManagerModalProps {
  lang: Language;
  profiles: Profile[];
  activeProfileId: string | null;
  onClose: () => void;
  onSelectProfile: (id: string) => void;
  onCreateProfile: (data: Omit<Profile, 'id' | 'createdAt'>) => void;
  onUpdateProfile: (id: string, data: Omit<Profile, 'id' | 'createdAt'>) => void;
  onDeleteProfile: (id: string) => void;
  onExportBackup: () => void;
  onImportBackup: (jsonText: string) => boolean;
}

const EMBLEMS: ProfileEmblem[] = ['leaf', 'mountain', 'wave', 'sun', 'compass', 'feather'];

export function ProfileManagerModal({
  lang,
  profiles,
  activeProfileId,
  onClose,
  onSelectProfile,
  onCreateProfile,
  onUpdateProfile,
  onDeleteProfile,
  onExportBackup,
  onImportBackup,
}: ProfileManagerModalProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [handle, setHandle] = useState('');
  const [roleLabel, setRoleLabel] = useState(
    lang === 'ca' ? 'Docent i Creador/a' : 'Educator & Learner'
  );
  const [bio, setBio] = useState('');
  const [emblem, setEmblem] = useState<ProfileEmblem>('leaf');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  function startEdit(profile: Profile) {
    setEditingId(profile.id);
    setName(profile.name);
    setHandle(profile.handle);
    setRoleLabel(profile.roleLabel);
    setBio(profile.bio);
    setEmblem(profile.emblem);
    setErrorMsg(null);
  }

  function resetForm() {
    setEditingId(null);
    setName('');
    setHandle('');
    setRoleLabel(lang === 'ca' ? 'Estudiant / Creador' : 'Learner / Creator');
    setBio('');
    setEmblem('leaf');
    setErrorMsg(null);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const validationErr = validateProfileInput(name, roleLabel);
    if (validationErr === 'name_too_short') {
      setErrorMsg(t(lang, 'errNameShort'));
      return;
    }
    if (validationErr === 'role_too_short') {
      setErrorMsg(t(lang, 'errRoleShort'));
      return;
    }

    const cleanHandle =
      handle.trim() ||
      `@${name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '')
        .slice(0, 14) || 'user'}`;

    const payload = {
      name: name.trim(),
      handle: cleanHandle.startsWith('@') ? cleanHandle : `@${cleanHandle}`,
      roleLabel: roleLabel.trim(),
      bio: bio.trim(),
      emblem,
    };

    if (editingId) {
      onUpdateProfile(editingId, payload);
      setStatusMsg(lang === 'ca' ? 'Perfil actualitzat.' : 'Profile updated.');
    } else {
      onCreateProfile(payload);
      setStatusMsg(lang === 'ca' ? 'Perfil creat i activat!' : 'Profile created and activated!');
    }
    resetForm();
  }

  function handleFileImport(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = onImportBackup(String(reader.result || ''));
      setStatusMsg(ok ? t(lang, 'backupSuccess') : t(lang, 'backupError'));
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-md"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="glass-panel max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl p-6 md:p-8"
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/15 pb-5">
          <div>
            <h2 id="profile-modal-title" className="text-xl font-semibold text-white">
              {t(lang, 'profileManagerTitle')}
            </h2>
            <p className="mt-1 text-sm text-white/75">{t(lang, 'profileManagerDesc')}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t(lang, 'close')}
            className="rounded-xl border border-white/15 bg-white/10 p-2 text-white/80 hover:bg-white/20 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Existing Profiles List */}
          <div className="space-y-3 lg:col-span-6">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white/90">
                {lang === 'ca' ? 'Perfils guardats' : 'Saved Profiles'} ({profiles.length})
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onExportBackup}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-white/20 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>{t(lang, 'exportBackupBtn')}</span>
                </button>
                <label className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-white/20 cursor-pointer">
                  <Upload className="h-3.5 w-3.5" />
                  <span>{t(lang, 'importBackupBtn')}</span>
                  <input
                    type="file"
                    accept="application/json,.json"
                    onChange={handleFileImport}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>

            <div className="space-y-2.5">
              {profiles.length === 0 ? (
                <div className="rounded-2xl border border-white/15 bg-white/6 p-5 text-center text-xs text-white/75">
                  {t(lang, 'noProfilesDesc')}
                </div>
              ) : (
                profiles.map((p) => {
                  const isActive = p.id === activeProfileId;
                  return (
                    <div
                      key={p.id}
                      className={`flex items-center justify-between gap-3 rounded-2xl border p-3.5 transition-colors ${
                        isActive
                          ? 'border-white/55 bg-white/18'
                          : 'border-white/15 bg-white/6'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectProfile(p.id)}
                        className="flex min-w-0 flex-1 items-center gap-3 text-left cursor-pointer"
                      >
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                            isActive ? 'bg-white text-slate-950' : 'bg-white/15 text-white'
                          }`}
                        >
                          <ProfileEmblemIcon emblem={p.emblem} className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="truncate text-sm font-semibold text-white">{p.name}</span>
                            {isActive && <Check className="h-3.5 w-3.5 shrink-0 text-white" />}
                          </div>
                          <div className="truncate text-xs text-white/70">
                            {p.roleLabel} · {p.handle}
                          </div>
                        </div>
                      </button>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEdit(p)}
                          className="rounded-lg border border-white/15 px-2.5 py-1.5 text-xs font-medium text-white/85 hover:bg-white/15 cursor-pointer"
                        >
                          {t(lang, 'edit')}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteProfile(p.id)}
                          aria-label={`${t(lang, 'delete')} ${p.name}`}
                          className="rounded-lg border border-white/15 p-1.5 text-white/70 hover:bg-red-500/25 hover:text-white cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {statusMsg && (
              <p className="rounded-xl border border-white/25 bg-white/12 px-3.5 py-2 text-xs font-medium text-white">
                {statusMsg}
              </p>
            )}
          </div>

          {/* Profile Creator / Editor Form */}
          <form onSubmit={handleSubmit} className="space-y-4 lg:col-span-6">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">
                {editingId
                  ? lang === 'ca'
                    ? 'Editar perfil'
                    : 'Edit Profile'
                  : t(lang, 'createNewProfile')}
              </h3>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-xs text-white/75 underline hover:text-white cursor-pointer"
                >
                  {t(lang, 'cancel')}
                </button>
              )}
            </div>

            <div>
              <label htmlFor="prof-name" className="mb-1.5 block text-xs font-medium text-white/80">
                {t(lang, 'profileNameLabel')}
              </label>
              <input
                id="prof-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Núria Riera"
                className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="prof-handle" className="mb-1.5 block text-xs font-medium text-white/80">
                  {t(lang, 'profileHandleLabel')}
                </label>
                <input
                  id="prof-handle"
                  type="text"
                  value={handle}
                  onChange={(e) => setHandle(e.target.value)}
                  placeholder="@nuria.r"
                  className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label htmlFor="prof-role" className="mb-1.5 block text-xs font-medium text-white/80">
                  {t(lang, 'profileRoleLabel')}
                </label>
                <input
                  id="prof-role"
                  type="text"
                  value={roleLabel}
                  onChange={(e) => setRoleLabel(e.target.value)}
                  placeholder="Estudiant, Docent..."
                  className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="prof-bio" className="mb-1.5 block text-xs font-medium text-white/80">
                {t(lang, 'profileBioLabel')}
              </label>
              <input
                id="prof-bio"
                type="text"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder={
                  lang === 'ca' ? 'Interessos o especialitat...' : 'Interests or focus area...'
                }
                className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <span className="mb-1.5 block text-xs font-medium text-white/80">
                {t(lang, 'profileEmblemLabel')}
              </span>
              <div className="flex flex-wrap gap-2">
                {EMBLEMS.map((em) => (
                  <button
                    key={em}
                    type="button"
                    onClick={() => setEmblem(em)}
                    aria-label={em}
                    className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-all cursor-pointer ${
                      emblem === em
                        ? 'border-white bg-white text-slate-950'
                        : 'border-white/20 bg-white/8 text-white hover:bg-white/18'
                    }`}
                  >
                    <ProfileEmblemIcon emblem={em} className="h-5 w-5" />
                  </button>
                ))}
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
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{editingId ? t(lang, 'saveProfileAction') : t(lang, 'createProfileAction')}</span>
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
