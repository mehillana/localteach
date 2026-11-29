export type Language = 'ca' | 'en';

export type NatureThemeId =
  | 'alpine-lake'
  | 'ancient-forest'
  | 'coastal-cliffs'
  | 'nordic-aurora'
  | 'meadow-wildflowers'
  | 'canyon-waterfall';

export type ProfileEmblem = 'leaf' | 'mountain' | 'wave' | 'sun' | 'compass' | 'feather';

export interface Profile {
  id: string;
  name: string;
  handle: string;
  roleLabel: string;
  bio: string;
  emblem: ProfileEmblem;
  createdAt: string;
}

export type ClassworkType = 'assignment' | 'quiz' | 'project' | 'question' | 'exam' | 'material';

export type QuestionKind = 'single' | 'multiple' | 'short';

export interface QuizQuestion {
  id: string;
  prompt: string;
  kind: QuestionKind;
  options: string[];
  correctIndices: number[];
  acceptedAnswers?: string[];
  points: number;
  explanation?: string;
}

export interface RubricLevel {
  label: string;
  points: number;
  description: string;
}

export interface RubricCriterion {
  id: string;
  title: string;
  maxPoints: number;
  levels: RubricLevel[];
}

export interface ProjectMilestone {
  id: string;
  title: string;
}

export interface CommentItem {
  id: string;
  authorId: string;
  authorName: string;
  content: string;
  createdAt: string;
}

export interface Announcement {
  id: string;
  authorId: string;
  authorName: string;
  title?: string;
  content: string;
  pinned?: boolean;
  attachmentLabel?: string;
  attachmentUrl?: string;
  createdAt: string;
  comments: CommentItem[];
}

export interface ClassworkItem {
  id: string;
  type: ClassworkType;
  title: string;
  topic: string;
  description: string;
  dueDate: string;
  maxPoints: number;
  timeLimitMinutes?: number;
  resourceUrl?: string;
  questions?: QuizQuestion[];
  milestones?: ProjectMilestone[];
  rubric?: RubricCriterion[];
  createdAt: string;
  comments: CommentItem[];
}

export interface FlashcardItem {
  id: string;
  front: string;
  back: string;
}

export type SubmissionStatus = 'assigned' | 'turned_in' | 'graded';

export interface Submission {
  id: string;
  classworkId: string;
  profileId: string;
  profileName: string;
  status: SubmissionStatus;
  textResponse?: string;
  linkUrl?: string;
  completedMilestoneIds?: string[];
  quizAnswers?: Record<string, number[] | string>;
  rubricSelections?: Record<string, number>;
  score?: number;
  feedback?: string;
  submittedAt?: string;
  gradedAt?: string;
}

export interface ClassroomMember {
  profileId: string;
  name: string;
  roleLabel: string;
  joinedAt: string;
  isOrganizer: boolean;
}

export interface Classroom {
  id: string;
  code: string;
  title: string;
  subject: string;
  section: string;
  description: string;
  natureTheme: NatureThemeId;
  creatorId: string;
  creatorName: string;
  createdAt: string;
  updatedAt: string;
  announcements: Announcement[];
  classwork: ClassworkItem[];
  flashcards?: FlashcardItem[];
  submissions: Submission[];
  members: ClassroomMember[];
}

export interface StudyNote {
  classId: string;
  content: string;
  updatedAt: string;
}

export interface LocalTeachBackup {
  version: 1;
  exportedAt: string;
  profiles: Profile[];
  activeProfileId: string | null;
  classes: Classroom[];
  notes: Record<string, StudyNote>;
  language: Language;
  ambientTheme: NatureThemeId;
}
