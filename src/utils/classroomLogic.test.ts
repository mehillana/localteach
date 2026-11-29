import test from 'node:test';
import assert from 'node:assert/strict';
import {
  scoreQuizOrExam,
  calculateRubricTotal,
  computeStudentAverage,
  validateProfileInput,
  validateClassInput,
} from './classroomLogic';
import { ClassworkItem, QuizQuestion, RubricCriterion, Submission } from '../types/classroom';

test('scoreQuizOrExam scores single, multiple, and short-answer questions accurately', () => {
  const questions: QuizQuestion[] = [
    {
      id: 'q1',
      prompt: 'Quin gas absorbeixen les plantes?',
      kind: 'single',
      options: ['Oxigen', 'CO2', 'Heli'],
      correctIndices: [1],
      points: 10,
    },
    {
      id: 'q2',
      prompt: 'Selecciona els arbres de fulla perenne',
      kind: 'multiple',
      options: ['Pi negre', 'Faig', 'Alzina'],
      correctIndices: [0, 2],
      points: 10,
    },
    {
      id: 'q3',
      prompt: 'Capital de Catalunya?',
      kind: 'short',
      options: [],
      correctIndices: [],
      acceptedAnswers: ['Barcelona'],
      points: 10,
    },
  ];

  const result = scoreQuizOrExam(questions, {
    q1: [1],
    q2: [2, 0], // order independent
    q3: '  barcelona ',
  });

  assert.equal(result.autoScore, 30);
  assert.equal(result.maxAutoScore, 30);
  assert.equal(result.percentage, 100);
});

test('scoreQuizOrExam flags open-ended short answer without acceptedAnswers for manual review', () => {
  const questions: QuizQuestion[] = [
    {
      id: 'q1',
      prompt: 'Explica el cicle de l’aigua',
      kind: 'short',
      options: [],
      correctIndices: [],
      points: 20,
    },
  ];

  const result = scoreQuizOrExam(questions, { q1: 'Evaporació i condensació' });
  assert.equal(result.autoScore, 0);
  assert.equal(result.maxAutoScore, 0);
  assert.equal(result.totalMaxScore, 20);
  assert.equal(result.breakdown[0].requiresManualReview, true);
});

test('calculateRubricTotal sums selected rubric criterion levels', () => {
  const rubric: RubricCriterion[] = [
    {
      id: 'r1',
      title: 'Rigor científic',
      maxPoints: 10,
      levels: [
        { label: 'Excel·lent', points: 10, description: 'Sense errors' },
        { label: 'Bàsic', points: 6, description: 'Errors menors' },
      ],
    },
    {
      id: 'r2',
      title: 'Claredat',
      maxPoints: 5,
      levels: [
        { label: 'Molt clar', points: 5, description: 'Estructura impecable' },
        { label: 'Millorable', points: 2, description: 'Poc ordenat' },
      ],
    },
  ];

  const total = calculateRubricTotal(rubric, { r1: 0, r2: 1 });
  assert.equal(total, 12);
});

test('computeStudentAverage computes weighted percentage across graded work', () => {
  const classwork: ClassworkItem[] = [
    {
      id: 'cw1',
      type: 'assignment',
      title: 'Tasca 1',
      topic: 'Tema 1',
      description: 'Desc',
      dueDate: '2026-12-01',
      maxPoints: 20,
      createdAt: '2026-10-01',
      comments: [],
    },
    {
      id: 'cw2',
      type: 'exam',
      title: 'Examen 1',
      topic: 'Tema 1',
      description: 'Desc',
      dueDate: '2026-12-05',
      maxPoints: 80,
      createdAt: '2026-10-02',
      comments: [],
    },
  ];
  const submissions: Submission[] = [
    { id: 's1', classworkId: 'cw1', profileId: 'p1', profileName: 'Anna', status: 'graded', score: 20 },
    { id: 's2', classworkId: 'cw2', profileId: 'p1', profileName: 'Anna', status: 'graded', score: 60 },
  ];

  assert.equal(computeStudentAverage(classwork, submissions, 'p1'), 80);
  assert.equal(computeStudentAverage(classwork, submissions, 'p2'), null);
});

test('validation helpers catch empty fields', () => {
  assert.equal(validateProfileInput('A', 'Docent'), 'name_too_short');
  assert.equal(validateProfileInput('Clara', ''), 'role_too_short');
  assert.equal(validateProfileInput('Clara', 'Estudiant'), null);
  assert.equal(validateClassInput('X', 'Biologia'), 'title_too_short');
  assert.equal(validateClassInput('Biologia Marina', 'Ciències'), null);
});
