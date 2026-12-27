"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Clock,
  FileDown,
  Lightbulb,
  MessageSquareText,
  NotebookPen,
  PenTool,
  Sparkles,
  Target,
} from "lucide-react";
import {
  formatHours,
  formatWeekNumber,
  getAdjacentLessons,
  getPhaseById,
  getStoryByWeek,
  getWeeklyQuizByWeek,
} from "@/lib/courseData";
import { useProgress } from "@/context/ProgressContext";
import { useGlossaryDrawer } from "@/context/GlossaryDrawerContext";
import { VideoPlayer } from "@/components/VideoPlayer";
import { HighlightedText } from "@/components/HighlightedText";
import type { Lesson } from "@/types/course";

interface LessonViewProps {
  lesson: Lesson;
}

export function LessonView({ lesson }: LessonViewProps) {
  const {
    state,
    completedLessonsSet,
    toggleLessonComplete,
    setExerciseAnswer,
    setLessonNote,
  } = useProgress();
  const { openTerm } = useGlossaryDrawer();

  const [mode, setMode] = useState<"simple" | "board">("simple");

  const phase = getPhaseById(lesson.phaseId);
  const story = getStoryByWeek(lesson.weekNumber);
  const weeklyQuiz = getWeeklyQuizByWeek(lesson.weekNumber);
  const { previous, next } = getAdjacentLessons(lesson.id);

  const isCompleted = completedLessonsSet.has(lesson.id);
  const exerciseValue = state.exerciseAnswers[lesson.id] ?? "";
  const noteValue = state.lessonNotes[lesson.id] ?? "";

  return (
    <div className="space-y-6">
      {/* Lesson Header Card */}
      <header className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="rounded-full px-3 py-1 text-xs font-bold text-white"
            style={{ backgroundColor: phase?.accentColor ?? "#2C5E6B" }}
          >
            {lesson.lessonLabel}
          </span>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            {lesson.weekLabel}
          </span>
          {phase && (
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-400">
              Fase {phase.number}: {phase.shortName}
            </span>
          )}
          <span className="inline-flex items-center gap-1 rounded-full bg-cyan-50 px-3 py-1 text-xs font-semibold text-cyan-800 dark:bg-cyan-950/60 dark:text-cyan-300">
            <Clock className="h-3.5 w-3.5" />
            {formatHours(lesson.estimatedHours)}
          </span>
        </div>

        <h1 className="mt-3 font-display text-2xl font-bold leading-snug text-slate-900 dark:text-white sm:text-3xl">
          {lesson.title}
        </h1>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
          <button
            type="button"
            onClick={() => toggleLessonComplete(lesson.id)}
            className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold shadow-sm transition ${
              isCompleted
                ? "bg-emerald-600 text-white hover:bg-emerald-700"
                : "bg-navy text-white hover:bg-navy-light dark:bg-tealbrand dark:hover:bg-tealbrand-light"
            }`}
          >
            {isCompleted ? (
              <>
                <CheckCircle2 className="h-4 w-4" />
                Aula Concluída
              </>
            ) : (
              <>
                <Circle className="h-4 w-4" />
                Marcar Aula como Concluída
              </>
            )}
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {story && (
              <Link
                href={`/historias/${story.id}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-story/25 bg-story/5 px-3.5 py-2 text-xs font-semibold text-story transition hover:bg-story/10 dark:border-purple-800 dark:bg-purple-950/30 dark:text-purple-200"
              >
                <BookOpen className="h-3.5 w-3.5" />
                Ler {story.chapterLabel}
              </Link>
            )}

            {previous ? (
              <Link
                href={`/aulas/${previous.id}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Aula Anterior
              </Link>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-100 px-3.5 py-2 text-xs text-slate-400 dark:border-slate-800">
                <ArrowLeft className="h-3.5 w-3.5" />
                Aula Anterior
              </span>
            )}

            {next ? (
              <Link
                href={`/aulas/${next.id}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                Próxima Aula
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <Link
                href="/certificado"
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400"
              >
                Ver Certificado
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Video Player */}
      <section aria-label="Player de vídeo da aula">
        <VideoPlayer lesson={lesson} />
      </section>

      {/* Language Toggle: Modo Simples vs Modo Diretoria */}
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Diálogo Técnico Traduzido
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Alterne entre explicação sem jargão e visão executiva para reuniões e entrevistas.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Alternador de linguagem da aula"
            className="inline-flex rounded-2xl bg-slate-100 p-1 dark:bg-slate-800"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "simple"}
              onClick={() => setMode("simple")}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
                mode === "simple"
                  ? "bg-white text-tealbrand shadow-sm dark:bg-slate-900 dark:text-teal-300"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Modo Simples
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "board"}
              onClick={() => setMode("board")}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
                mode === "board"
                  ? "bg-navy text-white shadow-sm dark:bg-story"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              <Briefcase className="h-3.5 w-3.5" />
              Modo Diretoria
            </button>
          </div>
        </div>

        <div className="mt-5">
          {mode === "simple" ? (
            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-800/40">
                <p className="font-serif text-base leading-8 text-slate-800 dark:text-slate-100 sm:text-lg">
                  <HighlightedText
                    text={lesson.simpleMode.explanation}
                    weekNumber={lesson.weekNumber}
                  />
                </p>
                <p className="mt-3 text-[11px] text-slate-500 dark:text-slate-400">
                  Dica: clique nos termos sublinhados em azul-petróleo para abrir a tradução instantânea.
                </p>
              </div>

              <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-5 dark:border-amber-900/50 dark:bg-amber-950/30">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                  <Lightbulb className="h-4 w-4" />
                  Exemplo do Dia a Dia
                </div>
                <p className="mt-2 text-sm leading-relaxed text-amber-950 dark:text-amber-100 sm:text-base">
                  {lesson.simpleMode.dailyExample}
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="rounded-2xl border border-navy/15 bg-navy/[0.03] p-5 dark:border-indigo-900/50 dark:bg-indigo-950/25">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-navy dark:text-indigo-300">
                  <Briefcase className="h-4 w-4" />
                  Síntese Executiva / Entrevista de Gestor de IA
                </div>
                <ul className="mt-3 space-y-3">
                  {lesson.boardMode.bullets.map((bullet, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 text-sm leading-relaxed text-slate-800 dark:text-slate-100 sm:text-base"
                    >
                      <span className="mt-1.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-navy text-[11px] font-bold text-white dark:bg-story">
                        {idx + 1}
                      </span>
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-tealbrand/30 bg-tealbrand/5 p-5 dark:border-teal-800 dark:bg-teal-950/30">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-tealbrand dark:text-teal-300">
                  <Target className="h-4 w-4" />
                  Entregável Prático Esperado
                </div>
                <p className="mt-2 text-sm font-semibold leading-relaxed text-slate-900 dark:text-white sm:text-base">
                  {lesson.boardMode.expectedDeliverable}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Clickable Related Terms */}
        {lesson.relatedTerms.length > 0 && (
          <div className="mt-6 border-t border-slate-100 pt-4 dark:border-slate-800">
            <div className="mb-2.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <MessageSquareText className="h-3.5 w-3.5 text-tealbrand dark:text-teal-300" />
              Tradutor Técnico Clicável ({lesson.relatedTerms.length} termos)
            </div>
            <div className="flex flex-wrap gap-2">
              {lesson.relatedTerms.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => openTerm(term, lesson.weekNumber)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-tealbrand/25 bg-tealbrand/5 px-3 py-1.5 text-xs font-semibold text-tealbrand-dark transition hover:border-tealbrand hover:bg-tealbrand hover:text-white dark:border-teal-700 dark:bg-teal-950/40 dark:text-teal-200 dark:hover:bg-teal-700 dark:hover:text-white"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Practice & Memory */}
      <section className="grid gap-4 lg:grid-cols-2">
        <div className="flex flex-col rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-story dark:text-purple-300">
            <PenTool className="h-4 w-4" />
            Mini-Exercício de 5 minutos
          </div>
          <p className="mt-2 text-sm font-medium leading-relaxed text-slate-800 dark:text-slate-200">
            {lesson.simpleMode.miniExercise}
          </p>
          <textarea
            value={exerciseValue}
            onChange={(e) => setExerciseAnswer(lesson.id, e.target.value)}
            rows={5}
            placeholder="Escreva sua resposta aqui — salvo automaticamente no seu navegador..."
            className="mt-3 w-full flex-1 resize-y rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-900 outline-none transition focus:border-story focus:bg-white focus:ring-2 focus:ring-story/15 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:border-purple-400"
          />
          <div className="mt-2 text-right text-[11px] text-slate-400">
            {exerciseValue.trim() ? "✓ Salvo automaticamente" : "Aguardando sua resposta"}
          </div>
        </div>

        <div className="flex flex-col rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-tealbrand dark:text-teal-300">
            <NotebookPen className="h-4 w-4" />
            Minhas Anotações desta Aula
          </div>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Registre insights do vídeo, comandos, links extras ou dúvidas para revisar antes da prova da semana.
          </p>
          <textarea
            value={noteValue}
            onChange={(e) => setLessonNote(lesson.id, e.target.value)}
            rows={5}
            placeholder="Suas notas pessoais desta aula..."
            className="mt-3 w-full flex-1 resize-y rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-900 outline-none transition focus:border-tealbrand focus:bg-white focus:ring-2 focus:ring-tealbrand/15 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:border-teal-400"
          />
          <div className="mt-2 text-right text-[11px] text-slate-400">
            {noteValue.trim() ? "✓ Salvo automaticamente" : "Suas notas ficam no seu backup .json"}
          </div>
        </div>
      </section>

      {/* Bottom Navigation & Weekly Quiz CTA */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-2">
          {weeklyQuiz && (
            <Link
              href={`/provas?quiz=${weeklyQuiz.id}`}
              className="inline-flex items-center gap-2 rounded-xl bg-amber-100 px-4 py-2 text-xs font-bold text-amber-900 transition hover:bg-amber-200 dark:bg-amber-950/60 dark:text-amber-200 dark:hover:bg-amber-900/60"
            >
              <ClipboardCheck className="h-4 w-4" />
              Fazer Prova da Semana {formatWeekNumber(lesson.weekNumber)}
            </Link>
          )}
          <Link
            href={`/apostilas?week=${lesson.weekNumber}`}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <FileDown className="h-4 w-4" />
            Apostila da Semana {formatWeekNumber(lesson.weekNumber)}
          </Link>
        </div>

        <div className="flex items-center gap-2">
          {previous && (
            <Link
              href={`/aulas/${previous.id}`}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {previous.lessonLabel}
            </Link>
          )}
          {next && (
            <Link
              href={`/aulas/${next.id}`}
              className="inline-flex items-center gap-1 rounded-xl bg-tealbrand px-4 py-2 text-xs font-bold text-white hover:bg-tealbrand-light"
            >
              {next.lessonLabel}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </section>
    </div>
  );
}
