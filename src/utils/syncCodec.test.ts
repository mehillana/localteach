import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generateClassCode,
  encodeClassShareCode,
  decodeClassShareCode,
  encodeSubmissionCode,
  decodeSubmissionCode,
  extractSyncToken,
  mergeClassSnapshot,
} from './syncCodec';
import { Classroom, Submission } from '../types/classroom';

const sampleClassroom: Classroom = {
  id: 'cls-1',
  code: 'LT-ECO1',
  title: 'Ecologia Alpina',
  subject: 'Ciències Naturals',
  section: 'Grup A',
  description: 'Estudi dels ecosistemes d’alta muntanya.',
  natureTheme: 'alpine-lake',
  creatorId: 'prof-1',
  creatorName: 'Marta Soler',
  createdAt: '2026-10-01T10:00:00.000Z',
  updatedAt: '2026-10-02T10:00:00.000Z',
  announcements: [
    {
      id: 'ann-1',
      authorId: 'prof-1',
      authorName: 'Marta Soler',
      content: 'Benvinguts al curs!',
      createdAt: '2026-10-01T10:05:00.000Z',
      comments: [],
    },
  ],
  classwork: [
    {
      id: 'cw-1',
      type: 'quiz',
      title: 'Quiz Flora Pirinenca',
      topic: 'Botànica',
      description: 'Test ràpid de reconeixement.',
      dueDate: '2026-12-01',
      maxPoints: 20,
      createdAt: '2026-10-01T11:00:00.000Z',
      comments: [],
    },
  ],
  submissions: [
    {
      id: 'sub-local',
      classworkId: 'cw-1',
      profileId: 'stu-1',
      profileName: 'Pau Vila',
      status: 'graded',
      score: 18,
      submittedAt: '2026-10-02T09:00:00.000Z',
    },
  ],
  members: [
    {
      profileId: 'prof-1',
      name: 'Marta Soler',
      roleLabel: 'Docent',
      joinedAt: '2026-10-01T10:00:00.000Z',
      isOrganizer: true,
    },
  ],
};

test('generateClassCode produces deterministic LT-XXXX format when seeded', () => {
  const c1 = generateClassCode('Ecologia Alpina 2026');
  const c2 = generateClassCode('Ecologia Alpina 2026');
  assert.equal(c1, c2);
  assert.match(c1, /^LT-[A-Z2-9]{4}$/);
});

test('encodeClassShareCode and decodeClassShareCode round-trip catalan unicode characters', () => {
  const token = encodeClassShareCode(sampleClassroom);
  assert.ok(token.startsWith('LT1:'));
  const decoded = decodeClassShareCode(token);
  assert.ok(decoded);
  assert.equal(decoded.title, 'Ecologia Alpina');
  assert.equal(decoded.classwork[0].title, 'Quiz Flora Pirinenca');
  assert.equal(decoded.submissions.length, 0);
});

test('extractSyncToken parses #join= URL links cleanly', () => {
  const token = encodeClassShareCode(sampleClassroom);
  const url = `https://user.github.io/localteach/#join=${encodeURIComponent(token)}`;
  assert.equal(extractSyncToken(url), token);
  const decodedFromUrl = decodeClassShareCode(url);
  assert.equal(decodedFromUrl?.code, 'LT-ECO1');
});

test('decodeClassShareCode rejects invalid tokens safely', () => {
  assert.equal(decodeClassShareCode('INVALID_CODE'), null);
  assert.equal(decodeClassShareCode('LT1:not-valid-base64!!!'), null);
});

test('encodeSubmissionCode and decodeSubmissionCode round-trip student work', () => {
  const sub: Submission = {
    id: 'sub-99',
    classworkId: 'cw-1',
    profileId: 'stu-2',
    profileName: 'Laia Puig',
    status: 'turned_in',
    textResponse: 'Resposta completa sobre el pi negre.',
    submittedAt: '2026-10-03T12:00:00.000Z',
  };
  const code = encodeSubmissionCode('LT-ECO1', sub);
  assert.ok(code.startsWith('SUB1:'));
  const decoded = decodeSubmissionCode(code);
  assert.ok(decoded);
  assert.equal(decoded.classCode, 'LT-ECO1');
  assert.equal(decoded.submission.profileName, 'Laia Puig');
});

test('mergeClassSnapshot preserves existing local submissions while importing new classwork', () => {
  const incoming: Classroom = {
    ...sampleClassroom,
    title: 'Ecologia Alpina Avançada',
    submissions: [],
    classwork: [
      ...sampleClassroom.classwork,
      {
        id: 'cw-2',
        type: 'exam',
        title: 'Examen Parcial',
        topic: 'Avaluació',
        description: 'Examen de 30 minuts',
        dueDate: '2026-12-15',
        maxPoints: 50,
        createdAt: '2026-10-04T10:00:00.000Z',
        comments: [],
      },
    ],
  };

  const merged = mergeClassSnapshot(sampleClassroom, incoming);
  assert.equal(merged.title, 'Ecologia Alpina Avançada');
  assert.equal(merged.classwork.length, 2);
  assert.equal(merged.submissions.length, 1);
  assert.equal(merged.submissions[0].score, 18);
});
