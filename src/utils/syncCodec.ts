import { Classroom, Submission } from '../types/classroom';

const CLASS_TOKEN_PREFIX = 'LT1:';
const SUB_TOKEN_PREFIX = 'SUB1:';

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/**
 * Generates a deterministic universal short code like LT-A49K from a seed,
 * or a clean random short code when no seed is supplied.
 */
export function generateClassCode(seed?: string): string {
  if (!seed || seed.trim().length === 0) {
    let suffix = '';
    for (let i = 0; i < 4; i++) {
      const idx = Math.floor(Math.random() * CODE_ALPHABET.length);
      suffix += CODE_ALPHABET[idx];
    }
    return `LT-${suffix}`;
  }

  let hash = 2166136261;
  const normalized = seed.trim().toLowerCase();
  for (let i = 0; i < normalized.length; i++) {
    hash ^= normalized.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  hash = hash >>> 0;

  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += CODE_ALPHABET[hash % CODE_ALPHABET.length];
    hash = Math.floor(hash / CODE_ALPHABET.length) + ((hash ^ (i * 31)) >>> 0);
  }
  return `LT-${suffix}`;
}

function utf8ToBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToUtf8(b64url: string): string {
  const padded = b64url.replace(/-/g, '+').replace(/_/g, '/');
  const padLength = (4 - (padded.length % 4)) % 4;
  const binary = atob(padded + '='.repeat(padLength));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

/**
 * Extracts raw LT1:... or SUB1:... token from a full URL hash, query, or pasted text.
 */
export function extractSyncToken(rawInput: string): string {
  const trimmed = rawInput.trim();
  if (!trimmed) return '';

  const joinHashMatch = trimmed.match(/join=([^&\s]+)/i);
  if (joinHashMatch && joinHashMatch[1]) {
    try {
      return decodeURIComponent(joinHashMatch[1]).trim();
    } catch {
      return joinHashMatch[1].trim();
    }
  }

  return trimmed.replace(/\s+/g, '');
}

/**
 * Encodes a complete portable Classroom snapshot into a universal cross-device LT1: token.
 */
export function encodeClassShareCode(classroom: Classroom): string {
  const portablePayload: Classroom = {
    ...classroom,
    // Keep announcements, classwork, rubrics, questions, and metadata universal;
    // omit private personal submissions from the class template broadcast unless empty.
    submissions: [],
    members: classroom.members.slice(0, 20),
  };
  const json = JSON.stringify(portablePayload);
  return `${CLASS_TOKEN_PREFIX}${utf8ToBase64Url(json)}`;
}

/**
 * Decodes a universal LT1: token (or URL containing #join=LT1:...) into a Classroom object.
 */
export function decodeClassShareCode(rawToken: string): Classroom | null {
  try {
    const clean = extractSyncToken(rawToken);
    if (!clean.startsWith(CLASS_TOKEN_PREFIX)) return null;
    const body = clean.slice(CLASS_TOKEN_PREFIX.length);
    if (!body) return null;
    const json = base64UrlToUtf8(body);
    const parsed = JSON.parse(json) as Partial<Classroom>;
    if (!parsed || !parsed.id || !parsed.code || !parsed.title || !Array.isArray(parsed.classwork)) {
      return null;
    }
    return {
      id: parsed.id,
      code: parsed.code,
      title: parsed.title,
      subject: parsed.subject || 'General',
      section: parsed.section || '',
      description: parsed.description || '',
      natureTheme: parsed.natureTheme || 'alpine-lake',
      creatorId: parsed.creatorId || 'universal-host',
      creatorName: parsed.creatorName || 'Organizer',
      createdAt: parsed.createdAt || new Date().toISOString(),
      updatedAt: parsed.updatedAt || new Date().toISOString(),
      announcements: Array.isArray(parsed.announcements) ? parsed.announcements : [],
      classwork: Array.isArray(parsed.classwork) ? parsed.classwork : [],
      flashcards: Array.isArray(parsed.flashcards) ? parsed.flashcards : [],
      submissions: Array.isArray(parsed.submissions) ? parsed.submissions : [],
      members: Array.isArray(parsed.members) ? parsed.members : [],
    };
  } catch {
    return null;
  }
}

export interface PortableSubmissionBundle {
  classCode: string;
  submission: Submission;
}

/**
 * Encodes a student's completed submission so they can send it back to an organizer on any computer.
 */
export function encodeSubmissionCode(classCode: string, submission: Submission): string {
  const payload: PortableSubmissionBundle = { classCode, submission };
  return `${SUB_TOKEN_PREFIX}${utf8ToBase64Url(JSON.stringify(payload))}`;
}

export function decodeSubmissionCode(rawToken: string): PortableSubmissionBundle | null {
  try {
    const clean = extractSyncToken(rawToken);
    if (!clean.startsWith(SUB_TOKEN_PREFIX)) return null;
    const json = base64UrlToUtf8(clean.slice(SUB_TOKEN_PREFIX.length));
    const parsed = JSON.parse(json) as Partial<PortableSubmissionBundle>;
    if (!parsed || !parsed.classCode || !parsed.submission || !parsed.submission.classworkId) {
      return null;
    }
    return {
      classCode: parsed.classCode,
      submission: parsed.submission,
    };
  } catch {
    return null;
  }
}

/**
 * Merges an incoming cross-device classroom snapshot into an existing local classroom
 * without overwriting the local learner's submissions, comments, or local members.
 */
export function mergeClassSnapshot(existing: Classroom, incoming: Classroom): Classroom {
  const announcementMap = new Map(existing.announcements.map((a) => [a.id, a]));
  for (const incAnn of incoming.announcements) {
    const prev = announcementMap.get(incAnn.id);
    if (!prev) {
      announcementMap.set(incAnn.id, incAnn);
    } else {
      const commentMap = new Map(prev.comments.map((c) => [c.id, c]));
      for (const c of incAnn.comments) {
        if (!commentMap.has(c.id)) commentMap.set(c.id, c);
      }
      announcementMap.set(incAnn.id, {
        ...incAnn,
        comments: Array.from(commentMap.values()),
      });
    }
  }

  const classworkMap = new Map(existing.classwork.map((cw) => [cw.id, cw]));
  for (const incCw of incoming.classwork) {
    const prev = classworkMap.get(incCw.id);
    if (!prev) {
      classworkMap.set(incCw.id, incCw);
    } else {
      const commentMap = new Map(prev.comments.map((c) => [c.id, c]));
      for (const c of incCw.comments) {
        if (!commentMap.has(c.id)) commentMap.set(c.id, c);
      }
      classworkMap.set(incCw.id, {
        ...incCw,
        comments: Array.from(commentMap.values()),
      });
    }
  }

  const memberMap = new Map(existing.members.map((m) => [m.profileId, m]));
  for (const incMem of incoming.members) {
    if (!memberMap.has(incMem.profileId)) {
      memberMap.set(incMem.profileId, incMem);
    }
  }

  const flashcardMap = new Map((existing.flashcards || []).map((f) => [f.id, f]));
  for (const incCard of incoming.flashcards || []) {
    if (!flashcardMap.has(incCard.id)) {
      flashcardMap.set(incCard.id, incCard);
    }
  }

  return {
    ...existing,
    title: incoming.title,
    subject: incoming.subject,
    section: incoming.section,
    description: incoming.description,
    natureTheme: incoming.natureTheme,
    updatedAt: new Date().toISOString(),
    announcements: Array.from(announcementMap.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ),
    classwork: Array.from(classworkMap.values()),
    flashcards: Array.from(flashcardMap.values()),
    submissions: existing.submissions,
    members: Array.from(memberMap.values()),
  };
}
