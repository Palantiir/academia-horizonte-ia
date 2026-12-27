"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  ALL_WEEKS,
  CERTIFICATE_MIN_LESSONS,
  LESSONS,
  QUIZZES_DATA,
  STORIES,
  TOTAL_HOURS,
  TOTAL_LESSONS,
  TOTAL_QUIZZES,
  TOTAL_STORIES,
  extractYouTubeId,
  generateCertificateCode,
  getLessonById,
  getLessonsByWeek,
  getStoryByWeek,
} from "@/lib/courseData";
import type {
  CertificateEligibility,
  NextStepInfo,
  QuizAttempt,
  QuizResultRecord,
  StudentProgressState,
  ThemeMode,
} from "@/types/course";

const STORAGE_KEY = "academia-horizonte-ia-progress-v1";

function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getPreviousDateKey(dateKey: string): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() - 1);
  return getLocalDateKey(dt);
}

const DEFAULT_STATE: StudentProgressState = {
  version: 1,
  studentName: "",
  theme: "light",
  completedLessons: [],
  completedStories: [],
  lessonNotes: {},
  exerciseAnswers: {},
  customVideos: {},
  quizResults: {},
  streakCount: 0,
  lastActiveDate: null,
  certificateIssuedAt: null,
  certificateCode: null,
};

function sanitizeRecord<T>(raw: unknown, validator: (v: unknown) => v is T): Record<string, T> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const result: Record<string, T> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (validator(v)) result[k] = v;
  }
  return result;
}

function isStringArray(v: unknown): v is string[] {
  return Array.isArray(v) && v.every((item) => typeof item === "string");
}

function isString(v: unknown): v is string {
  return typeof v === "string";
}

function isQuizResultRecord(v: unknown): v is QuizResultRecord {
  if (!v || typeof v !== "object" || Array.isArray(v)) return false;
  const obj = v as Record<string, unknown>;
  if (typeof obj.bestScore !== "number" || typeof obj.passed !== "boolean") return false;
  if (!Array.isArray(obj.attempts)) return false;
  return obj.attempts.every((a) => {
    if (!a || typeof a !== "object") return false;
    const att = a as Record<string, unknown>;
    return (
      typeof att.date === "string" &&
      typeof att.score === "number" &&
      typeof att.correctCount === "number" &&
      typeof att.totalQuestions === "number" &&
      typeof att.passed === "boolean"
    );
  });
}

function parseProgressState(raw: unknown): StudentProgressState | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;

  const theme: ThemeMode = obj.theme === "dark" ? "dark" : "light";
  const completedLessons = isStringArray(obj.completedLessons)
    ? Array.from(new Set(obj.completedLessons))
    : [];
  const completedStories = isStringArray(obj.completedStories)
    ? Array.from(new Set(obj.completedStories))
    : [];

  return {
    version: 1,
    studentName: typeof obj.studentName === "string" ? obj.studentName : "",
    theme,
    completedLessons,
    completedStories,
    lessonNotes: sanitizeRecord(obj.lessonNotes, isString),
    exerciseAnswers: sanitizeRecord(obj.exerciseAnswers, isString),
    customVideos: sanitizeRecord(obj.customVideos, isString),
    quizResults: sanitizeRecord(obj.quizResults, isQuizResultRecord),
    streakCount: typeof obj.streakCount === "number" && obj.streakCount >= 0 ? obj.streakCount : 0,
    lastActiveDate: typeof obj.lastActiveDate === "string" ? obj.lastActiveDate : null,
    certificateIssuedAt:
      typeof obj.certificateIssuedAt === "string" ? obj.certificateIssuedAt : null,
    certificateCode: typeof obj.certificateCode === "string" ? obj.certificateCode : null,
  };
}

function applyStreak(prev: StudentProgressState): Pick<StudentProgressState, "streakCount" | "lastActiveDate"> {
  const today = getLocalDateKey();
  if (prev.lastActiveDate === today) {
    return { streakCount: Math.max(prev.streakCount, 1), lastActiveDate: today };
  }
  const yesterday = getPreviousDateKey(today);
  if (prev.lastActiveDate === yesterday) {
    return { streakCount: prev.streakCount + 1, lastActiveDate: today };
  }
  return { streakCount: 1, lastActiveDate: today };
}

function computeEligibility(state: StudentProgressState): CertificateEligibility {
  const completedLessonsCount = state.completedLessons.filter((id) =>
    LESSONS.some((l) => l.id === id)
  ).length;
  const lessonsRequirementMet = completedLessonsCount >= CERTIFICATE_MIN_LESSONS;

  const phaseExamsPassedCount = QUIZZES_DATA.phaseExams.filter(
    (exam) => state.quizResults[exam.id]?.passed
  ).length;
  const allPhaseExamsPassed = phaseExamsPassedCount === QUIZZES_DATA.phaseExams.length;
  const finalExamPassed = Boolean(state.quizResults[QUIZZES_DATA.finalExam.id]?.passed);
  const examsRequirementMet = allPhaseExamsPassed || finalExamPassed;

  return {
    isEligible: lessonsRequirementMet && examsRequirementMet,
    completedLessonsCount,
    minLessonsRequired: CERTIFICATE_MIN_LESSONS,
    lessonsRequirementMet,
    phaseExamsPassedCount,
    allPhaseExamsPassed,
    finalExamPassed,
    examsRequirementMet,
  };
}

interface ProgressContextValue {
  state: StudentProgressState;
  isHydrated: boolean;
  completedLessonsSet: Set<string>;
  completedStoriesSet: Set<string>;
  completedLessonsCount: number;
  completedStoriesCount: number;
  passedQuizzesCount: number;
  completedHours: number;
  overallProgressPercent: number;
  averageQuizScore: number | null;
  nextStep: NextStepInfo;
  certificateEligibility: CertificateEligibility;
  toggleLessonComplete: (lessonId: string) => void;
  toggleStoryComplete: (storyId: string) => void;
  setLessonNote: (lessonId: string, note: string) => void;
  setExerciseAnswer: (lessonId: string, answer: string) => void;
  setCustomVideo: (lessonId: string, rawUrlOrId: string | null) => { ok: boolean; error?: string };
  recordQuizAttempt: (quizId: string, correctCount: number, totalQuestions: number, passingScore: number) => QuizAttempt;
  setStudentName: (name: string) => void;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  exportBackup: () => void;
  importBackup: (jsonText: string) => { ok: true } | { ok: false; error: string };
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<StudentProgressState>(DEFAULT_STATE);
  const [isHydrated, setIsHydrated] = useState(false);

  // Hydrate from localStorage once on mount
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = parseProgressState(JSON.parse(saved));
        if (parsed) {
          // If last active date is older than yesterday, reset visual streak until next action
          const today = getLocalDateKey();
          const yesterday = getPreviousDateKey(today);
          const streakValid =
            parsed.lastActiveDate === today || parsed.lastActiveDate === yesterday;
          setState({
            ...parsed,
            streakCount: streakValid ? parsed.streakCount : 0,
          });
        }
      } else if (window.matchMedia?.("(prefers-color-scheme: dark)").matches) {
        setState((prev) => ({ ...prev, theme: "dark" }));
      }
    } catch {
      // Ignore corrupt storage gracefully
    } finally {
      setIsHydrated(true);
    }
  }, []);

  // Sync dark class & persist to localStorage
  useEffect(() => {
    if (!isHydrated) return;
    document.documentElement.classList.toggle("dark", state.theme === "dark");
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Quota or privacy mode
    }
  }, [state, isHydrated]);

  // Auto-issue certificate code once unlocked
  useEffect(() => {
    if (!isHydrated) return;
    const elig = computeEligibility(state);
    if (elig.isEligible && (!state.certificateIssuedAt || !state.certificateCode)) {
      const issuedAt = state.certificateIssuedAt ?? new Date().toISOString();
      const code = generateCertificateCode(state.studentName || "ESTUDANTE", issuedAt);
      setState((prev) => ({
        ...prev,
        certificateIssuedAt: issuedAt,
        certificateCode: code,
      }));
    }
  }, [isHydrated, state]);

  const toggleLessonComplete = useCallback((lessonId: string) => {
    setState((prev) => {
      const exists = prev.completedLessons.includes(lessonId);
      const completedLessons = exists
        ? prev.completedLessons.filter((id) => id !== lessonId)
        : [...prev.completedLessons, lessonId];
      const streak = exists
        ? { streakCount: prev.streakCount, lastActiveDate: prev.lastActiveDate }
        : applyStreak(prev);
      return { ...prev, completedLessons, ...streak };
    });
  }, []);

  const toggleStoryComplete = useCallback((storyId: string) => {
    setState((prev) => {
      const exists = prev.completedStories.includes(storyId);
      const completedStories = exists
        ? prev.completedStories.filter((id) => id !== storyId)
        : [...prev.completedStories, storyId];
      const streak = exists
        ? { streakCount: prev.streakCount, lastActiveDate: prev.lastActiveDate }
        : applyStreak(prev);
      return { ...prev, completedStories, ...streak };
    });
  }, []);

  const setLessonNote = useCallback((lessonId: string, note: string) => {
    setState((prev) => ({
      ...prev,
      lessonNotes: { ...prev.lessonNotes, [lessonId]: note },
      ...applyStreak(prev),
    }));
  }, []);

  const setExerciseAnswer = useCallback((lessonId: string, answer: string) => {
    setState((prev) => ({
      ...prev,
      exerciseAnswers: { ...prev.exerciseAnswers, [lessonId]: answer },
      ...applyStreak(prev),
    }));
  }, []);

  const setCustomVideo = useCallback(
    (lessonId: string, rawUrlOrId: string | null): { ok: boolean; error?: string } => {
      if (rawUrlOrId === null || rawUrlOrId.trim() === "") {
        setState((prev) => {
          const nextCustom = { ...prev.customVideos };
          delete nextCustom[lessonId];
          return { ...prev, customVideos: nextCustom };
        });
        return { ok: true };
      }

      const videoId = extractYouTubeId(rawUrlOrId);
      if (!videoId) {
        return {
          ok: false,
          error:
            "URL ou ID do YouTube inválido. Cole um link como youtube.com/watch?v=... ou youtu.be/...",
        };
      }

      setState((prev) => ({
        ...prev,
        customVideos: { ...prev.customVideos, [lessonId]: videoId },
        ...applyStreak(prev),
      }));
      return { ok: true };
    },
    []
  );

  const recordQuizAttempt = useCallback(
    (quizId: string, correctCount: number, totalQuestions: number, passingScore: number): QuizAttempt => {
      const score =
        totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
      const passed = score >= passingScore;
      const attempt: QuizAttempt = {
        date: new Date().toISOString(),
        score,
        correctCount,
        totalQuestions,
        passed,
      };

      setState((prev) => {
        const existing = prev.quizResults[quizId];
        const nextBest = existing ? Math.max(existing.bestScore, score) : score;
        const nextPassed = Boolean(existing?.passed || passed);
        const attempts = existing ? [attempt, ...existing.attempts].slice(0, 20) : [attempt];

        return {
          ...prev,
          quizResults: {
            ...prev.quizResults,
            [quizId]: {
              bestScore: nextBest,
              passed: nextPassed,
              attempts,
            },
          },
          ...applyStreak(prev),
        };
      });

      return attempt;
    },
    []
  );

  const setStudentName = useCallback((name: string) => {
    setState((prev) => {
      const nextCode =
        prev.certificateIssuedAt
          ? generateCertificateCode(name || "ESTUDANTE", prev.certificateIssuedAt)
          : prev.certificateCode;
      return { ...prev, studentName: name, certificateCode: nextCode };
    });
  }, []);

  const setTheme = useCallback((theme: ThemeMode) => {
    setState((prev) => ({ ...prev, theme }));
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({ ...prev, theme: prev.theme === "dark" ? "light" : "dark" }));
  }, []);

  const exportBackup = useCallback(() => {
    const payload = {
      app: "Academia Horizonte IA",
      exportedAt: new Date().toISOString(),
      data: state,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `academia-horizonte-backup-${getLocalDateKey()}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }, [state]);

  const importBackup = useCallback(
    (jsonText: string): { ok: true } | { ok: false; error: string } => {
      try {
        const parsedJson: unknown = JSON.parse(jsonText);
        const candidate =
          parsedJson &&
          typeof parsedJson === "object" &&
          !Array.isArray(parsedJson) &&
          "data" in parsedJson
            ? (parsedJson as { data: unknown }).data
            : parsedJson;

        const valid = parseProgressState(candidate);
        if (!valid) {
          return {
            ok: false,
            error: "O arquivo JSON não corresponde ao formato de backup da Academia Horizonte IA.",
          };
        }

        setState(valid);
        return { ok: true };
      } catch {
        return {
          ok: false,
          error: "Não foi possível ler o arquivo. Verifique se é um JSON válido.",
        };
      }
    },
    []
  );

  const completedLessonsSet = useMemo(
    () => new Set(state.completedLessons),
    [state.completedLessons]
  );
  const completedStoriesSet = useMemo(
    () => new Set(state.completedStories),
    [state.completedStories]
  );

  const completedLessonsCount = useMemo(
    () => state.completedLessons.filter((id) => Boolean(getLessonById(id))).length,
    [state.completedLessons]
  );

  const completedStoriesCount = useMemo(
    () => state.completedStories.filter((id) => STORIES.some((s) => s.id === id)).length,
    [state.completedStories]
  );

  const passedQuizzesCount = useMemo(
    () => Object.values(state.quizResults).filter((r) => r.passed).length,
    [state.quizResults]
  );

  const completedHours = useMemo(() => {
    const sum = state.completedLessons.reduce((acc, id) => {
      const lesson = getLessonById(id);
      return acc + (lesson?.estimatedHours ?? 0);
    }, 0);
    return Math.min(sum, TOTAL_HOURS);
  }, [state.completedLessons]);

  const overallProgressPercent = useMemo(() => {
    const totalItems = TOTAL_LESSONS + TOTAL_STORIES + TOTAL_QUIZZES;
    const completedItems = completedLessonsCount + completedStoriesCount + passedQuizzesCount;
    return Math.round((completedItems / totalItems) * 100);
  }, [completedLessonsCount, completedStoriesCount, passedQuizzesCount]);

  const averageQuizScore = useMemo(() => {
    const records = Object.values(state.quizResults);
    if (records.length === 0) return null;
    const sum = records.reduce((acc, r) => acc + r.bestScore, 0);
    return Math.round(sum / records.length);
  }, [state.quizResults]);

  const nextStep = useMemo<NextStepInfo>(() => {
    for (const week of ALL_WEEKS) {
      const story = getStoryByWeek(week);
      if (story && !completedStoriesSet.has(story.id)) {
        return {
          kind: "story",
          id: story.id,
          href: `/historias/${story.id}`,
          weekNumber: week,
          phaseId: story.phaseId,
          label: `${story.chapterLabel} • Semana ${String(week).padStart(2, "0")}`,
          title: story.title,
          subtitle: "Leia o capítulo da Saga da Empresa Horizonte antes de iniciar as aulas desta semana.",
        };
      }
      const weekLessons = getLessonsByWeek(week);
      const pendingLesson = weekLessons.find((l) => !completedLessonsSet.has(l.id));
      if (pendingLesson) {
        return {
          kind: "lesson",
          id: pendingLesson.id,
          href: `/aulas/${pendingLesson.id}`,
          weekNumber: week,
          phaseId: pendingLesson.phaseId,
          label: `${pendingLesson.lessonLabel} • ${pendingLesson.weekLabel}`,
          title: pendingLesson.title,
          subtitle: pendingLesson.simpleMode.explanation.slice(0, 145) + (pendingLesson.simpleMode.explanation.length > 145 ? "…" : ""),
        };
      }
    }

    return {
      kind: "complete",
      id: "certificado",
      href: "/certificado",
      weekNumber: 24,
      phaseId: "fase-4",
      label: "Trilha Concluída • 216h",
      title: "Parabéns! Todos os capítulos e aulas foram finalizados",
      subtitle: "Acesse seu Certificado Simbólico de Conclusão ou revise qualquer semana no seu ritmo.",
    };
  }, [completedLessonsSet, completedStoriesSet]);

  const certificateEligibility = useMemo(() => computeEligibility(state), [state]);

  const value = useMemo<ProgressContextValue>(
    () => ({
      state,
      isHydrated,
      completedLessonsSet,
      completedStoriesSet,
      completedLessonsCount,
      completedStoriesCount,
      passedQuizzesCount,
      completedHours,
      overallProgressPercent,
      averageQuizScore,
      nextStep,
      certificateEligibility,
      toggleLessonComplete,
      toggleStoryComplete,
      setLessonNote,
      setExerciseAnswer,
      setCustomVideo,
      recordQuizAttempt,
      setStudentName,
      setTheme,
      toggleTheme,
      exportBackup,
      importBackup,
    }),
    [
      state,
      isHydrated,
      completedLessonsSet,
      completedStoriesSet,
      completedLessonsCount,
      completedStoriesCount,
      passedQuizzesCount,
      completedHours,
      overallProgressPercent,
      averageQuizScore,
      nextStep,
      certificateEligibility,
      toggleLessonComplete,
      toggleStoryComplete,
      setLessonNote,
      setExerciseAnswer,
      setCustomVideo,
      recordQuizAttempt,
      setStudentName,
      setTheme,
      toggleTheme,
      exportBackup,
      importBackup,
    ]
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error("useProgress deve ser usado dentro de ProgressProvider");
  }
  return ctx;
}
