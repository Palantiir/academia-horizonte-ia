"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Award,
  CheckCircle2,
  ClipboardCheck,
  Layers,
  Play,
  Trophy,
} from "lucide-react";
import {
  PHASES,
  QUIZZES_DATA,
  formatWeekNumber,
  getPhaseById,
  getQuizById,
} from "@/lib/courseData";
import { useProgress } from "@/context/ProgressContext";
import { QuizRunner } from "@/components/QuizRunner";
import type { Quiz } from "@/types/course";

function QuizzesContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { state, passedQuizzesCount, averageQuizScore } = useProgress();

  const [tab, setTab] = useState<"weekly" | "phase" | "final">("weekly");
  const [phaseFilter, setPhaseFilter] = useState("all");
  const [activeQuizId, setActiveQuizId] = useState<string | null>(null);

  useEffect(() => {
    const paramQuiz = searchParams.get("quiz");
    if (paramQuiz) {
      const found = getQuizById(paramQuiz);
      if (found) {
        setActiveQuizId(found.id);
        setTab(found.type);
      }
    }
  }, [searchParams]);

  const activeQuiz: Quiz | undefined = activeQuizId ? getQuizById(activeQuizId) : undefined;

  const openQuiz = (quizId: string) => {
    setActiveQuizId(quizId);
    router.replace(`/provas?quiz=${quizId}`, { scroll: false });
  };

  const closeQuiz = () => {
    setActiveQuizId(null);
    router.replace("/provas", { scroll: false });
  };

  if (activeQuiz) {
    return <QuizRunner quiz={activeQuiz} onBack={closeQuiz} />;
  }

  const weeklyList =
    phaseFilter === "all"
      ? QUIZZES_DATA.weeklyQuizzes
      : QUIZZES_DATA.weeklyQuizzes.filter((q) => q.phaseId === phaseFilter);

  const renderQuizCard = (quiz: Quiz) => {
    const result = state.quizResults[quiz.id];
    const phase = getPhaseById(quiz.phaseId);

    return (
      <article
        key={quiz.id}
        className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-sm transition hover:shadow-md dark:bg-slate-900 ${
          result?.passed
            ? "border-emerald-300 dark:border-emerald-800"
            : "border-slate-200 dark:border-slate-800"
        }`}
      >
        <div>
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {quiz.weekNumber ? (
                <span className="rounded-full bg-navy px-2.5 py-0.5 text-[11px] font-bold text-white dark:bg-tealbrand">
                  Sem. {formatWeekNumber(quiz.weekNumber)}
                </span>
              ) : quiz.type === "phase" ? (
                <span
                  className="rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white"
                  style={{ backgroundColor: phase?.accentColor ?? "#1B2A4A" }}
                >
                  Fase {phase?.number}
                </span>
              ) : (
                <span className="rounded-full bg-amber-500 px-2.5 py-0.5 text-[11px] font-bold text-slate-950">
                  Prova Final
                </span>
              )}
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {quiz.questions.length} questões
              </span>
            </div>

            {result?.passed && (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {result.bestScore}%
              </span>
            )}
          </div>

          <h3 className="mt-3 font-display text-base font-bold leading-snug text-slate-900 dark:text-white">
            {quiz.title}
          </h3>

          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            Nota mínima: {quiz.passingScore}%
            {result
              ? ` • ${result.attempts.length} tentativa(s) • Melhor: ${result.bestScore}%`
              : " • Ainda não realizada"}
          </p>
        </div>

        <button
          type="button"
          onClick={() => openQuiz(quiz.id)}
          className={`mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
            result?.passed
              ? "border border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200"
              : "bg-tealbrand text-white hover:bg-tealbrand-light"
          }`}
        >
          <Play className="h-3.5 w-3.5" />
          {result ? "Refazer Prova" : "Iniciar Prova"}
        </button>
      </article>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="rounded-3xl bg-gradient-to-br from-navy via-[#24395F] to-story p-6 text-white shadow-lg sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-teal-100">
          <ClipboardCheck className="h-3.5 w-3.5" />
          Sistema de Avaliação • 29 Provas • 151 Questões
        </span>
        <h1 className="mt-3 font-display text-2xl font-bold sm:text-3xl">
          Provas & Simulados
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-200 sm:text-base">
          Pratique com feedback explicativo imediato em cada questão. Para desbloquear o
          certificado, aprove nas <strong>4 Provas de Fase</strong> (ou na{" "}
          <strong>Prova Final</strong>) com nota mínima de <strong>70%</strong>.
        </p>

        <div className="mt-5 flex flex-wrap gap-3 text-xs font-semibold">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5">
            <Trophy className="h-3.5 w-3.5 text-amber-300" />
            {passedQuizzesCount} / 29 aprovadas
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5">
            Média geral: {averageQuizScore !== null ? `${averageQuizScore}%` : "—"}
          </span>
        </div>
      </section>

      {/* Tabs */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="inline-flex flex-wrap rounded-2xl bg-slate-200/70 p-1 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => setTab("weekly")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
              tab === "weekly"
                ? "bg-white text-navy shadow-sm dark:bg-slate-900 dark:text-white"
                : "text-slate-600 dark:text-slate-400"
            }`}
          >
            <ClipboardCheck className="h-3.5 w-3.5" />
            Provas Semanais (24)
          </button>
          <button
            type="button"
            onClick={() => setTab("phase")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
              tab === "phase"
                ? "bg-white text-navy shadow-sm dark:bg-slate-900 dark:text-white"
                : "text-slate-600 dark:text-slate-400"
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            Provas de Fase (4)
          </button>
          <button
            type="button"
            onClick={() => setTab("final")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
              tab === "final"
                ? "bg-amber-500 text-slate-950 shadow-sm"
                : "text-slate-600 dark:text-slate-400"
            }`}
          >
            <Award className="h-3.5 w-3.5" />
            Prova Final (20q)
          </button>
        </div>

        {tab === "weekly" && (
          <select
            value={phaseFilter}
            onChange={(e) => setPhaseFilter(e.target.value)}
            aria-label="Filtrar provas semanais por fase"
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-tealbrand dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <option value="all">Todas as Fases (24)</option>
            {PHASES.map((phase) => (
              <option key={phase.id} value={phase.id}>
                Fase {phase.number}: {phase.shortName}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Tab Content */}
      {tab === "weekly" && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {weeklyList.map(renderQuizCard)}
        </div>
      )}

      {tab === "phase" && (
        <div className="grid gap-4 md:grid-cols-2">
          {QUIZZES_DATA.phaseExams.map(renderQuizCard)}
        </div>
      )}

      {tab === "final" && (
        <div className="mx-auto max-w-2xl">
          {renderQuizCard(QUIZZES_DATA.finalExam)}
        </div>
      )}
    </div>
  );
}

export default function QuizzesPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
          Carregando sistema de provas...
        </div>
      }
    >
      <QuizzesContent />
    </Suspense>
  );
}
