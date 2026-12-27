export type PhaseId = "fase-1" | "fase-2" | "fase-3" | "fase-4";

export interface Phase {
  id: string;
  number: number;
  name: string;
  shortName: string;
  period: string;
  weeks: number[];
  totalHours: number;
  objective: string;
  accentColor: string;
  deliverables: string[];
}

export interface StoryChapter {
  id: string;
  chapterNumber: number;
  chapterLabel: string;
  weekNumber: number;
  phaseId: string;
  title: string;
  characters: string[];
  paragraphs: string[];
  analogy: string;
  keyTerms: string[];
}

export interface LessonSimpleMode {
  explanation: string;
  dailyExample: string;
  miniExercise: string;
}

export interface LessonBoardMode {
  bullets: string[];
  expectedDeliverable: string;
}

export interface LessonVideo {
  hasVerifiedVideo: boolean;
  title: string | null;
  url: string | null;
  embedUrl: string | null;
  language: string;
  youtubeSearchQueryPt: string;
  youtubeSearchQueryEn: string;
  googleSearchQuery: string;
}

export interface Lesson {
  id: string;
  lessonNumber: number;
  lessonLabel: string;
  weekNumber: number;
  weekLabel: string;
  phaseId: string;
  title: string;
  estimatedHours: number;
  simpleMode: LessonSimpleMode;
  boardMode: LessonBoardMode;
  video: LessonVideo;
  relatedTerms: string[];
}

export interface GlossaryTerm {
  id: string;
  term: string;
  simpleMeaning: string;
  analogy: string;
  interviewPitch: string;
  weekNumber: number;
  phaseId: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export type QuizType = "weekly" | "phase" | "final";

export interface Quiz {
  id: string;
  type: QuizType;
  weekNumber?: number;
  phaseId: string;
  title: string;
  passingScore: number;
  questions: QuizQuestion[];
}

export interface QuizzesDataset {
  passingScoreDefault: number;
  weeklyQuizzes: Quiz[];
  phaseExams: Quiz[];
  finalExam: Quiz;
}

export interface CourseSource {
  id: string;
  phase: string;
  week: string;
  title: string;
  type: string;
  url: string;
  notebookLmTip: string;
  suggestedNotebook: string;
}

export interface QuizAttempt {
  date: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  passed: boolean;
}

export interface QuizResultRecord {
  bestScore: number;
  passed: boolean;
  attempts: QuizAttempt[];
}

export type ThemeMode = "light" | "dark";

export interface StudentProgressState {
  version: 1;
  studentName: string;
  theme: ThemeMode;
  completedLessons: string[];
  completedStories: string[];
  lessonNotes: Record<string, string>;
  exerciseAnswers: Record<string, string>;
  customVideos: Record<string, string>;
  quizResults: Record<string, QuizResultRecord>;
  streakCount: number;
  lastActiveDate: string | null;
  certificateIssuedAt: string | null;
  certificateCode: string | null;
}

export interface NextStepInfo {
  kind: "story" | "lesson" | "complete";
  id: string;
  href: string;
  weekNumber: number;
  phaseId: string;
  label: string;
  title: string;
  subtitle: string;
}

export interface CertificateEligibility {
  isEligible: boolean;
  completedLessonsCount: number;
  minLessonsRequired: number;
  lessonsRequirementMet: boolean;
  phaseExamsPassedCount: number;
  allPhaseExamsPassed: boolean;
  finalExamPassed: boolean;
  examsRequirementMet: boolean;
}
