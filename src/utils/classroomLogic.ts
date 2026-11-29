import {
  Classroom,
  ClassworkItem,
  QuizQuestion,
  RubricCriterion,
  Submission,
} from '../types/classroom';

export interface QuestionScoreBreakdown {
  questionId: string;
  earned: number;
  max: number;
  isCorrect: boolean;
  requiresManualReview: boolean;
}

export interface QuizScoreResult {
  autoScore: number;
  maxAutoScore: number;
  totalMaxScore: number;
  percentage: number;
  breakdown: QuestionScoreBreakdown[];
}

function normalizeText(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function scoreQuizOrExam(
  questions: QuizQuestion[],
  answers: Record<string, number[] | string>
): QuizScoreResult {
  let autoScore = 0;
  let maxAutoScore = 0;
  let totalMaxScore = 0;
  const breakdown: QuestionScoreBreakdown[] = [];

  for (const q of questions) {
    totalMaxScore += q.points;
    const userAnswer = answers[q.id];

    if (q.kind === 'short') {
      const accepted = (q.acceptedAnswers || []).map(normalizeText).filter(Boolean);
      if (accepted.length === 0) {
        breakdown.push({
          questionId: q.id,
          earned: 0,
          max: q.points,
          isCorrect: false,
          requiresManualReview: true,
        });
        continue;
      }

      maxAutoScore += q.points;
      const textAnswer = typeof userAnswer === 'string' ? normalizeText(userAnswer) : '';
      const matched = textAnswer.length > 0 && accepted.includes(textAnswer);
      const earned = matched ? q.points : 0;
      autoScore += earned;
      breakdown.push({
        questionId: q.id,
        earned,
        max: q.points,
        isCorrect: matched,
        requiresManualReview: false,
      });
      continue;
    }

    maxAutoScore += q.points;
    const selected = Array.isArray(userAnswer) ? [...userAnswer].sort((a, b) => a - b) : [];
    const expected = [...q.correctIndices].sort((a, b) => a - b);

    const isExactMatch =
      selected.length === expected.length &&
      selected.every((val, idx) => val === expected[idx]);

    const earned = isExactMatch ? q.points : 0;
    autoScore += earned;

    breakdown.push({
      questionId: q.id,
      earned,
      max: q.points,
      isCorrect: isExactMatch,
      requiresManualReview: false,
    });
  }

  const denominator = maxAutoScore > 0 ? maxAutoScore : totalMaxScore;
  const percentage = denominator > 0 ? Math.round((autoScore / denominator) * 100) : 0;

  return {
    autoScore,
    maxAutoScore,
    totalMaxScore,
    percentage,
    breakdown,
  };
}

export function calculateRubricTotal(
  rubric: RubricCriterion[],
  selectedLevelIndices: Record<string, number>
): number {
  let total = 0;
  for (const criterion of rubric) {
    const levelIdx = selectedLevelIndices[criterion.id];
    if (levelIdx !== undefined && criterion.levels[levelIdx]) {
      total += criterion.levels[levelIdx].points;
    }
  }
  return total;
}

export function computeStudentAverage(
  classwork: ClassworkItem[],
  submissions: Submission[],
  profileId: string
): number | null {
  let earned = 0;
  let possible = 0;

  for (const item of classwork) {
    const sub = submissions.find(
      (s) => s.classworkId === item.id && s.profileId === profileId
    );
    if (sub && sub.status === 'graded' && typeof sub.score === 'number' && item.maxPoints > 0) {
      earned += sub.score;
      possible += item.maxPoints;
    }
  }

  if (possible === 0) return null;
  return Math.round((earned / possible) * 100);
}

export interface ClassStatsSummary {
  totalItems: number;
  pendingCount: number;
  completedCount: number;
  averagePercentage: number | null;
  memberCount: number;
}

export function computeClassStats(
  classroom: Classroom,
  activeProfileId: string
): ClassStatsSummary {
  const totalItems = classroom.classwork.length;
  let completedCount = 0;

  for (const item of classroom.classwork) {
    const sub = classroom.submissions.find(
      (s) => s.classworkId === item.id && s.profileId === activeProfileId
    );
    if (sub && (sub.status === 'turned_in' || sub.status === 'graded')) {
      completedCount++;
    }
  }

  return {
    totalItems,
    pendingCount: Math.max(0, totalItems - completedCount),
    completedCount,
    averagePercentage: computeStudentAverage(
      classroom.classwork,
      classroom.submissions,
      activeProfileId
    ),
    memberCount: classroom.members.length,
  };
}

export function validateProfileInput(name: string, roleLabel: string): string | null {
  if (name.trim().length < 2) return 'name_too_short';
  if (roleLabel.trim().length < 2) return 'role_too_short';
  return null;
}

export function validateClassInput(title: string, subject: string): string | null {
  if (title.trim().length < 2) return 'title_too_short';
  if (subject.trim().length < 2) return 'subject_too_short';
  return null;
}
