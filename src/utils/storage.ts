import {
  Classroom,
  Language,
  LocalTeachBackup,
  NatureThemeId,
  Profile,
  StudyNote,
} from '../types/classroom';

const KEYS = {
  profiles: 'localteach_profiles_v2',
  activeProfileId: 'localteach_active_profile_v2',
  classes: 'localteach_classes_v2',
  notes: 'localteach_notes_v2',
  language: 'localteach_language_v2',
  ambientTheme: 'localteach_ambient_theme_v2',
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadProfiles(): Profile[] {
  const existing = safeRead<Profile[] | null>(KEYS.profiles, null);
  return Array.isArray(existing) ? existing : [];
}

export function saveProfiles(profiles: Profile[]): void {
  safeWrite(KEYS.profiles, profiles);
}

export function loadActiveProfileId(profiles: Profile[]): string | null {
  const saved = safeRead<string | null>(KEYS.activeProfileId, null);
  if (saved && profiles.some((p) => p.id === saved)) {
    return saved;
  }
  return profiles[0]?.id || null;
}

export function saveActiveProfileId(profileId: string | null): void {
  safeWrite(KEYS.activeProfileId, profileId);
}

export function loadClasses(): Classroom[] {
  const existing = safeRead<Classroom[] | null>(KEYS.classes, null);
  return Array.isArray(existing) ? existing : [];
}

export function saveClasses(classes: Classroom[]): void {
  safeWrite(KEYS.classes, classes);
}

export function loadNotes(): Record<string, StudyNote> {
  return safeRead<Record<string, StudyNote>>(KEYS.notes, {});
}

export function saveNotes(notes: Record<string, StudyNote>): void {
  safeWrite(KEYS.notes, notes);
}

export function loadLanguage(): Language {
  const saved = safeRead<Language | null>(KEYS.language, null);
  if (saved === 'ca' || saved === 'en') return saved;
  return 'ca';
}

export function saveLanguage(lang: Language): void {
  safeWrite(KEYS.language, lang);
}

export function loadAmbientTheme(): NatureThemeId {
  const saved = safeRead<NatureThemeId | null>(KEYS.ambientTheme, null);
  return saved || 'alpine-lake';
}

export function saveAmbientTheme(theme: NatureThemeId): void {
  safeWrite(KEYS.ambientTheme, theme);
}

export function buildBackupPayload(
  profiles: Profile[],
  activeProfileId: string | null,
  classes: Classroom[],
  notes: Record<string, StudyNote>,
  language: Language,
  ambientTheme: NatureThemeId
): LocalTeachBackup {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    profiles,
    activeProfileId,
    classes,
    notes,
    language,
    ambientTheme,
  };
}

export function parseBackupPayload(jsonText: string): LocalTeachBackup | null {
  try {
    const parsed = JSON.parse(jsonText) as Partial<LocalTeachBackup>;
    if (!parsed || !Array.isArray(parsed.profiles) || !Array.isArray(parsed.classes)) {
      return null;
    }
    return {
      version: 1,
      exportedAt: parsed.exportedAt || new Date().toISOString(),
      profiles: parsed.profiles,
      activeProfileId: parsed.activeProfileId || parsed.profiles[0]?.id || null,
      classes: parsed.classes,
      notes: parsed.notes || {},
      language: parsed.language === 'en' ? 'en' : 'ca',
      ambientTheme: parsed.ambientTheme || 'alpine-lake',
    };
  } catch {
    return null;
  }
}
