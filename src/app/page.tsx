"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileDown,
  Flame,
  GraduationCap,
  Play,
  TrendingUp,
  Trophy,
  X,
} from "lucide-react";
import {
  ALL_WEEKS,
  PHASES,
  TOTAL_HOURS,
  TOTAL_LESSONS,
  TOTAL_QUIZZES,
  TOTAL_STORIES,
  formatHours,
  formatWeekNumber,
  getLessonsByPhase,
  getLessonsByWeek,
  getPhaseById,
  getStoryByWeek,
  getWeeklyQuizByWeek,
} from "@/lib/courseData";
import { useProgress } from "@/context/ProgressContext";

export default function DashboardPage() {
  const {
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
  } = useProgress();

  const [selectedWeek, setSelectedWeek] = useState<number | null>(null);

  const nextPhase = getPhaseById(nextStep.phaseId);

  const selectedWeekStory = selectedWeek ? getStoryByWeek(selectedWeek) : undefined;
  const selectedWeekLessons = selectedWeek ? getLessonsByWeek(selectedWeek) : [];
  const selectedWeekQuiz = selectedWeek ? getWeeklyQuizByWeek(selectedWeek) : undefined;

  const kpis = [
    {
      label: "Progresso Geral",
      value: isHydrated ? `${overallProgressPercent}%` : "—",
      sub: "Aulas, capítulos e provas",
      icon: TrendingUp,
      accent: "text-tealbrand dark:text-teal-300",
      bg: "bg-tealbrand/10 dark:bg-tealbrand/20",
    },
    {
      label: "Aulas Concluídas",
      value: isHydrated ? `${completedLessonsCount} / ${TOTAL_LESSONS}` : "—",
      sub: `${TOTAL_LESSONS - completedLessonsCount} pendentes`,
      icon: Play,
      accent: "text-navy dark:text-sky-300",
      bg: "bg-navy/10 dark:bg-sky-900/30",
    },
    {
      label: "Capítulos Lidos",
      value: isHydrated ? `${completedStoriesCount} / ${TOTAL_STORIES}` : "—",
      sub: "Saga da Empresa Horizonte",
      icon: BookOpen,
      accent: "text-story dark:text-purple-300",
      bg: "bg-story/10 dark:bg-purple-900/30",
    },
    {
      label: "Provas Aprovadas",
      value: isHydrated ? `${passedQuizzesCount} / ${TOTAL_QUIZZES}` : "—",
      sub: "Nota mínima: 70%",
      icon: ClipboardCheck,
      accent: "text-emerald-700 dark:text-emerald-300",
      bg: "bg-emerald-100 dark:bg-emerald-950/50",
    },
    {
      label: "Média nas Provas",
      value: isHydrated && averageQuizScore !== null ? `${averageQuizScore}%` : "—",
      sub: "Média das melhores notas",
      icon: Trophy,
      accent: "text-amber-700 dark:text-amber-300",
      bg: "bg-amber-100 dark:bg-amber-950/50",
    },
    {
      label: "Horas Cumpridas",
      value: isHydrated ? `${formatHours(completedHours)} / ${TOTAL_HOURS}h` : "—",
      sub: "Carga horária total",
      icon: Clock,
      accent: "text-cyan-700 dark:text-cyan-300",
      bg: "bg-cyan-100 dark:bg-cyan-950/50",
    },
    {
      label: "Sequência (Streak)",
      value: isHydrated ? `${state.streakCount} ${state.streakCount === 1 ? "dia" : "dias"}` : "—",
      sub: "Dias seguidos de estudo",
      icon: Flame,
      accent: "text-orange-600 dark:text-orange-300",
      bg: "bg-orange-100 dark:bg-orange-950/50",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Hero Card: Continuar de Onde Parei */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy via-[#213B5E] to-tealbrand p-6 text-white shadow-xl sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-16 left-1/3 h-44 w-44 rounded-full bg-teal-300/15 blur-2xl" />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide text-teal-100 backdrop-blur-sm">
                <GraduationCap className="h-3.5 w-3.5" />
                Continuar de Onde Parei
              </span>
              {nextPhase && (
                <span className="rounded-full border border-white/20 px-2.5 py-0.5 text-xs text-slate-200">
                  Fase {nextPhase.number}: {nextPhase.shortName}
                </span>
              )}
            </div>

            <div className="text-xs font-semibold uppercase tracking-wider text-teal-200">
              {nextStep.label}
            </div>

            <h1 className="font-display text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
              {nextStep.title}
            </h1>

            <p className="text-sm leading-relaxed text-slate-200 sm:text-base">
              {nextStep.subtitle}
            </p>
          </div>

          <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row lg:flex-col">
            <Link
              href={nextStep.href}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-navy shadow-md transition hover:bg-teal-50"
            >
              {nextStep.kind === "story"
                ? "Ler Capítulo Agora"
                : nextStep.kind === "lesson"
                ? "Abrir Próxima Aula"
                : "Abrir Meu Certificado"}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/certificado"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              <Award className="h-4 w-4 text-amber-300" />
              {certificateEligibility.isEligible
                ? "Certificado Liberado!"
                : `Certificado (${certificateEligibility.completedLessonsCount}/${certificateEligibility.minLessonsRequired} aulas)`}
            </Link>
          </div>
        </div>
      </section>

      {/* KPIs */}
      <section aria-label="Indicadores de progresso">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
          {kpis.map((kpi) => {
            const Icon = kpi.icon;
            return (
              <div
                key={kpi.label}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${kpi.bg} ${kpi.accent}`}>
                  <Icon className="h-4 w-4" />
                </div>
                <div className="mt-3">
                  <div className="font-display text-lg font-bold leading-tight text-slate-900 dark:text-white">
                    {kpi.value}
                  </div>
                  <div className="mt-0.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {kpi.label}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    {kpi.sub}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4 Fases Progress */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Progresso das 4 Fases
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Trilha estruturada de 6 meses (216 horas) rumo à arquitetura e gestão de IA em produção.
            </p>
          </div>
          <Link
            href="/apostilas"
            className="hidden items-center gap-1.5 text-xs font-semibold text-tealbrand hover:underline dark:text-teal-300 sm:inline-flex"
          >
            <FileDown className="h-4 w-4" />
            Gerar Apostilas
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {PHASES.map((phase) => {
            const phaseLessons = getLessonsByPhase(phase.id);
            const doneCount = phaseLessons.filter((l) => completedLessonsSet.has(l.id)).length;
            const percent = phaseLessons.length
              ? Math.round((doneCount / phaseLessons.length) * 100)
              : 0;
            const firstLesson = phaseLessons[0];
            const phaseExamPassed = Boolean(state.quizResults[`exam-${phase.id}`]?.passed);

            return (
              <article
                key={phase.id}
                className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span
                      className="inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white"
                      style={{ backgroundColor: phase.accentColor }}
                    >
                      Fase {phase.number} • {phase.period}
                    </span>
                    <h3 className="mt-2 font-display text-base font-bold text-slate-900 dark:text-white">
                      {phase.name.replace(/^Fase \d+:\s*/, "")}
                    </h3>
                  </div>
                  {phaseExamPassed && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" />
                      Aprovada
                    </span>
                  )}
                </div>

                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {phase.objective}
                </p>

                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-600 dark:text-slate-300">
                      {doneCount} de {phaseLessons.length} aulas • {phase.totalHours}h
                    </span>
                    <span style={{ color: phase.accentColor }} className="dark:text-teal-300">
                      {percent}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${percent}%`,
                        backgroundColor: phase.accentColor,
                      }}
                    />
                  </div>
                </div>

                <ul className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 dark:border-slate-800">
                  {phase.deliverables.map((deliv) => (
                    <li
                      key={deliv}
                      className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300"
                    >
                      <span
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{ backgroundColor: phase.accentColor }}
                      />
                      <span>{deliv}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 flex flex-wrap gap-2 pt-1">
                  {firstLesson && (
                    <Link
                      href={`/aulas/${firstLesson.id}`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                      Ir para aulas
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                  <Link
                    href={`/provas?quiz=exam-${phase.id}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-tealbrand hover:text-tealbrand dark:border-slate-700 dark:text-slate-300 dark:hover:border-teal-400"
                  >
                    <ClipboardCheck className="h-3.5 w-3.5" />
                    Prova da Fase {phase.number}
                  </Link>
                  <Link
                    href={`/apostilas?phase=${phase.id}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-tealbrand hover:text-tealbrand dark:border-slate-700 dark:text-slate-300 dark:hover:border-teal-400"
                  >
                    <FileDown className="h-3.5 w-3.5" />
                    Apostila
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 24 Weeks Visual Grid */}
      <section>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Mapa Visual das 24 Semanas
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Clique em qualquer semana para acessar o capítulo da história, as 3 aulas, a prova e a apostila.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600 dark:text-slate-400">
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-story" /> História
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-tealbrand" /> Aulas (3)
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Prova
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {ALL_WEEKS.map((weekNum) => {
            const story = getStoryByWeek(weekNum);
            const weekLessons = getLessonsByWeek(weekNum);
            const quiz = getWeeklyQuizByWeek(weekNum);
            const phase = PHASES.find((p) => p.weeks.includes(weekNum));
            const storyDone = story ? completedStoriesSet.has(story.id) : false;
            const lessonsDoneCount = weekLessons.filter((l) =>
              completedLessonsSet.has(l.id)
            ).length;
            const quizPassed = quiz ? Boolean(state.quizResults[quiz.id]?.passed) : false;
            const isSelected = selectedWeek === weekNum;
            const isComplete = storyDone && lessonsDoneCount === 3 && quizPassed;

            return (
              <button
                key={weekNum}
                type="button"
                onClick={() => setSelectedWeek(isSelected ? null : weekNum)}
                className={`group flex flex-col rounded-2xl border p-3 text-left transition ${
                  isSelected
                    ? "border-tealbrand bg-tealbrand/5 ring-2 ring-tealbrand/30 dark:border-teal-400 dark:bg-teal-950/30"
                    : isComplete
                    ? "border-emerald-300 bg-emerald-50/50 dark:border-emerald-800 dark:bg-emerald-950/20"
                    : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-display text-sm font-bold text-slate-900 dark:text-white">
                    Sem {formatWeekNumber(weekNum)}
                  </span>
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: phase?.accentColor ?? "#2C5E6B" }}
                    title={phase?.shortName}
                  />
                </div>

                {story && (
                  <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                    {story.title}
                  </p>
                )}

                <div className="mt-3 flex items-center gap-1.5">
                  <span
                    title={storyDone ? "Capítulo lido" : "Capítulo pendente"}
                    className={`h-2.5 w-2.5 rounded-full ${
                      storyDone ? "bg-story dark:bg-purple-400" : "bg-slate-200 dark:bg-slate-700"
                    }`}
                  />
                  {weekLessons.map((lesson) => {
                    const done = completedLessonsSet.has(lesson.id);
                    return (
                      <span
                        key={lesson.id}
                        title={`${lesson.lessonLabel}: ${done ? "Concluída" : "Pendente"}`}
                        className={`h-2.5 w-2.5 rounded-full ${
                          done ? "bg-tealbrand dark:bg-teal-400" : "bg-slate-200 dark:bg-slate-700"
                        }`}
                      />
                    );
                  })}
                  <span
                    title={quizPassed ? "Prova aprovada" : "Prova pendente"}
                    className={`ml-auto h-2.5 w-2.5 rounded-full ${
                      quizPassed ? "bg-emerald-500" : "bg-slate-200 dark:bg-slate-700"
                    }`}
                  />
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Week Quick Panel */}
        {selectedWeek !== null && (
          <div className="mt-4 rounded-2xl border border-tealbrand/30 bg-white p-5 shadow-lg dark:border-teal-800 dark:bg-slate-900">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-tealbrand dark:text-teal-300">
                  Semana {formatWeekNumber(selectedWeek)}
                </span>
                <h3 className="mt-0.5 font-display text-lg font-bold text-slate-900 dark:text-white">
                  {selectedWeekStory?.title ?? `Atividades da Semana ${formatWeekNumber(selectedWeek)}`}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedWeek(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
                aria-label="Fechar detalhes da semana"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {selectedWeekStory && (
                <Link
                  href={`/historias/${selectedWeekStory.id}`}
                  className="flex items-center gap-3 rounded-xl border border-story/25 bg-story/5 p-3 transition hover:bg-story/10 dark:border-purple-800 dark:bg-purple-950/30"
                >
                  <BookOpen className="h-4 w-4 shrink-0 text-story dark:text-purple-300" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-story dark:text-purple-200">
                      {selectedWeekStory.chapterLabel} • História
                    </div>
                    <div className="truncate text-[11px] text-slate-600 dark:text-slate-400">
                      {selectedWeekStory.title}
                    </div>
                  </div>
                </Link>
              )}

              {selectedWeekLessons.map((lesson) => {
                const done = completedLessonsSet.has(lesson.id);
                return (
                  <Link
                    key={lesson.id}
                    href={`/aulas/${lesson.id}`}
                    className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 transition hover:border-tealbrand hover:bg-tealbrand/5 dark:border-slate-800 dark:hover:border-teal-500"
                  >
                    {done ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                    ) : (
                      <Play className="h-4 w-4 shrink-0 text-tealbrand dark:text-teal-300" />
                    )}
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        {lesson.lessonLabel} ({formatHours(lesson.estimatedHours)})
                      </div>
                      <div className="truncate text-[11px] text-slate-600 dark:text-slate-400">
                        {lesson.title}
                      </div>
                    </div>
                  </Link>
                );
              })}

              {selectedWeekQuiz && (
                <Link
                  href={`/provas?quiz=${selectedWeekQuiz.id}`}
                  className="flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-3 transition hover:bg-amber-100/70 dark:border-amber-900/50 dark:bg-amber-950/30"
                >
                  <ClipboardCheck className="h-4 w-4 shrink-0 text-amber-700 dark:text-amber-300" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-amber-900 dark:text-amber-200">
                      Prova Semanal
                    </div>
                    <div className="truncate text-[11px] text-amber-800/80 dark:text-amber-300/80">
                      {state.quizResults[selectedWeekQuiz.id]
                        ? `Melhor nota: ${state.quizResults[selectedWeekQuiz.id].bestScore}%`
                        : `${selectedWeekQuiz.questions.length} questões`}
                    </div>
                  </div>
                </Link>
              )}

              <Link
                href={`/apostilas?week=${selectedWeek}`}
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 transition hover:border-tealbrand dark:border-slate-800 dark:bg-slate-800/60"
              >
                <FileDown className="h-4 w-4 shrink-0 text-navy dark:text-slate-200" />
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    Apostila da Semana
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-400">
                    PDF impresso ou Markdown (.md)
                  </div>
                </div>
              </Link>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
