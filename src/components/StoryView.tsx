"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Lightbulb,
  MessageSquareText,
  Play,
  Users,
} from "lucide-react";
import {
  formatWeekNumber,
  getAdjacentStories,
  getLessonsByWeek,
  getPhaseById,
} from "@/lib/courseData";
import { useProgress } from "@/context/ProgressContext";
import { useGlossaryDrawer } from "@/context/GlossaryDrawerContext";
import { HighlightedText } from "@/components/HighlightedText";
import type { StoryChapter } from "@/types/course";

interface StoryViewProps {
  story: StoryChapter;
}

export function StoryView({ story }: StoryViewProps) {
  const { completedStoriesSet, toggleStoryComplete } = useProgress();
  const { openTerm } = useGlossaryDrawer();

  const phase = getPhaseById(story.phaseId);
  const weekLessons = getLessonsByWeek(story.weekNumber);
  const firstLesson = weekLessons[0];
  const { previous, next } = getAdjacentStories(story.id);
  const isRead = completedStoriesSet.has(story.id);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Chapter Cover */}
      <header className="rounded-3xl bg-gradient-to-br from-story via-[#473B75] to-navy p-6 text-white shadow-lg sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold">
            <BookOpen className="h-3.5 w-3.5" />
            {story.chapterLabel}
          </span>
          <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
            Semana {formatWeekNumber(story.weekNumber)}
          </span>
          {phase && (
            <span className="rounded-full border border-white/25 px-3 py-1 text-xs text-purple-100">
              Fase {phase.number}: {phase.shortName}
            </span>
          )}
        </div>

        <h1 className="mt-4 font-serif text-3xl font-bold leading-tight sm:text-4xl">
          {story.title}
        </h1>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-purple-100">
          <Users className="h-4 w-4 text-purple-200" />
          {story.characters.map((char) => (
            <span
              key={char}
              className="rounded-full bg-white/10 px-2.5 py-0.5 font-medium"
            >
              {char}
            </span>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => toggleStoryComplete(story.id)}
            className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold shadow-sm transition ${
              isRead
                ? "bg-emerald-500 text-white hover:bg-emerald-600"
                : "bg-white text-story hover:bg-purple-50"
            }`}
          >
            {isRead ? (
              <>
                <CheckCircle2 className="h-4 w-4" />
                Capítulo Lido
              </>
            ) : (
              <>
                <Circle className="h-4 w-4" />
                Marcar Capítulo como Lido
              </>
            )}
          </button>

          {firstLesson && (
            <Link
              href={`/aulas/${firstLesson.id}`}
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              <Play className="h-4 w-4" />
              Ir para a 1ª Aula desta Semana ({firstLesson.lessonLabel})
            </Link>
          )}
        </div>
      </header>

      {/* Book-Style Story Body */}
      <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-10">
        <div className="space-y-6 font-serif text-lg leading-[1.9] text-slate-800 dark:text-slate-100">
          {story.paragraphs.map((paragraph, index) => (
            <p key={index} className={index === 0 ? "first-letter:float-left first-letter:mr-2 first-letter:font-display first-letter:text-5xl first-letter:font-bold first-letter:leading-none first-letter:text-story dark:first-letter:text-purple-300" : ""}>
              <HighlightedText text={paragraph} weekNumber={story.weekNumber} />
            </p>
          ))}
        </div>

        {/* Highlighted Analogy Box */}
        <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50/85 p-5 dark:border-amber-900/50 dark:bg-amber-950/30 sm:p-6">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
            <Lightbulb className="h-4 w-4" />
            Analogia para Nunca Esquecer
          </div>
          <p className="mt-2 font-serif text-lg italic leading-relaxed text-amber-950 dark:text-amber-100">
            “{story.analogy}”
          </p>
        </div>

        {/* Key Glossary Terms */}
        {story.keyTerms.length > 0 && (
          <div className="mt-8 border-t border-slate-100 pt-6 dark:border-slate-800">
            <div className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <MessageSquareText className="h-4 w-4 text-story dark:text-purple-300" />
              Termos-chave deste capítulo (clique para traduzir)
            </div>
            <div className="flex flex-wrap gap-2">
              {story.keyTerms.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => openTerm(term, story.weekNumber)}
                  className="rounded-full border border-story/25 bg-story/5 px-3.5 py-1.5 text-xs font-semibold text-story transition hover:bg-story hover:text-white dark:border-purple-700 dark:bg-purple-950/40 dark:text-purple-200 dark:hover:bg-purple-700 dark:hover:text-white"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        )}
      </article>

      {/* Bottom Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {previous ? (
            <Link
              href={`/historias/${previous.id}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <ArrowLeft className="h-4 w-4" />
              {previous.chapterLabel}
            </Link>
          ) : (
            <Link
              href="/historias"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <ArrowLeft className="h-4 w-4" />
              Todos os Capítulos
            </Link>
          )}
        </div>

        <div className="flex items-center gap-2">
          {firstLesson && (
            <Link
              href={`/aulas/${firstLesson.id}`}
              className="inline-flex items-center gap-1.5 rounded-xl bg-tealbrand px-4 py-2.5 text-xs font-bold text-white hover:bg-tealbrand-light"
            >
              <Play className="h-3.5 w-3.5" />
              Ir para {firstLesson.lessonLabel}
            </Link>
          )}
          {next && (
            <Link
              href={`/historias/${next.id}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              {next.chapterLabel}
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
