"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  GraduationCap,
  Play,
  Users,
} from "lucide-react";
import {
  LESSONS,
  PHASES,
  STORIES,
  formatHours,
  formatWeekNumber,
  getLessonsByWeek,
  getPhaseById,
} from "@/lib/courseData";
import { useProgress } from "@/context/ProgressContext";

const CHARACTERS = [
  {
    name: "Lucas",
    role: "Gestor de IA",
    desc: "Traduz engenharia complexa em decisões seguras, rápidas e financeiramente viáveis.",
    color: "bg-tealbrand",
  },
  {
    name: "Dona Marta",
    role: "CEO",
    desc: "Cobra impacto no negócio, previsibilidade de custos (FinOps), ROI e clareza executiva.",
    color: "bg-navy",
  },
  {
    name: "Rafael",
    role: "Comercial",
    desc: "Usuário real da linha de frente: traz as dores de manuais, códigos exatos e velocidade.",
    color: "bg-amber-600",
  },
  {
    name: "Carla",
    role: "Jurídico / LGPD",
    desc: "Garante segurança, privacidade, RBAC/RLS, proteção contra vazamentos e governança.",
    color: "bg-story",
  },
];

export default function StoriesHubPage() {
  const { completedStoriesSet, completedLessonsSet, completedStoriesCount, completedLessonsCount } =
    useProgress();

  const [view, setView] = useState<"stories" | "lessons">("stories");
  const [phaseFilter, setPhaseFilter] = useState<string>("all");

  const filteredStories =
    phaseFilter === "all"
      ? STORIES
      : STORIES.filter((s) => s.phaseId === phaseFilter);

  const filteredLessons =
    phaseFilter === "all"
      ? LESSONS
      : LESSONS.filter((l) => l.phaseId === phaseFilter);

  return (
    <div className="space-y-6">
      {/* Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-story via-[#4B3F7C] to-navy p-6 text-white shadow-lg sm:p-8">
        <div className="relative max-w-3xl space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-purple-100">
            <BookOpen className="h-3.5 w-3.5" />
            A Saga da Empresa Horizonte
          </span>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">
            Aprenda por Histórias & Mapa Completo de Aulas
          </h1>
          <p className="text-sm leading-relaxed text-purple-100 sm:text-base">
            Cada uma das 24 semanas começa com um capítulo realista acompanhando Lucas, Dona Marta,
            Rafael e Carla enfrentando problemas reais de IA em produção — antes de você mergulhar
            nas 72 aulas técnicas.
          </p>
          <div className="flex flex-wrap gap-3 pt-1 text-xs font-semibold">
            <span className="rounded-full bg-white/15 px-3 py-1">
              {completedStoriesCount} / 24 capítulos lidos
            </span>
            <span className="rounded-full bg-white/15 px-3 py-1">
              {completedLessonsCount} / 72 aulas concluídas
            </span>
          </div>
        </div>
      </section>

      {/* Cast */}
      <section aria-label="Personagens da saga" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {CHARACTERS.map((char) => (
          <div
            key={char.name}
            className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
          >
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-display text-sm font-bold text-white ${char.color}`}
            >
              {char.name[0]}
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-display text-sm font-bold text-slate-900 dark:text-white">
                  {char.name}
                </span>
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  ({char.role})
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {char.desc}
              </p>
            </div>
          </div>
        ))}
      </section>

      {/* Controls */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="inline-flex rounded-2xl bg-slate-200/70 p-1 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => setView("stories")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
              view === "stories"
                ? "bg-story text-white shadow-sm"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            Capítulos da História (24)
          </button>
          <button
            type="button"
            onClick={() => setView("lessons")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
              view === "lessons"
                ? "bg-tealbrand text-white shadow-sm"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <GraduationCap className="h-3.5 w-3.5" />
            Todas as Aulas (72)
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setPhaseFilter("all")}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              phaseFilter === "all"
                ? "bg-navy text-white dark:bg-tealbrand"
                : "bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            }`}
          >
            Todas as Fases
          </button>
          {PHASES.map((phase) => (
            <button
              key={phase.id}
              type="button"
              onClick={() => setPhaseFilter(phase.id)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                phaseFilter === phase.id
                  ? "text-white"
                  : "bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              }`}
              style={
                phaseFilter === phase.id
                  ? { backgroundColor: phase.accentColor }
                  : undefined
              }
            >
              Fase {phase.number}
            </button>
          ))}
        </div>
      </div>

      {/* Stories Grid */}
      {view === "stories" ? (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredStories.map((story) => {
            const read = completedStoriesSet.has(story.id);
            const phase = getPhaseById(story.phaseId);
            const weekLessons = getLessonsByWeek(story.weekNumber);
            const firstLesson = weekLessons[0];

            return (
              <article
                key={story.id}
                className={`flex flex-col rounded-2xl border bg-white p-5 shadow-sm transition hover:shadow-md dark:bg-slate-900 ${
                  read
                    ? "border-emerald-300 dark:border-emerald-800"
                    : "border-slate-200 dark:border-slate-800"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-story px-2.5 py-0.5 text-[11px] font-bold text-white">
                      {story.chapterLabel}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      Semana {formatWeekNumber(story.weekNumber)}
                    </span>
                    {phase && (
                      <span
                        className="text-[11px] font-semibold"
                        style={{ color: phase.accentColor }}
                      >
                        Fase {phase.number}
                      </span>
                    )}
                  </div>
                  {read && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" />
                      Lido
                    </span>
                  )}
                </div>

                <h2 className="mt-3 font-serif text-xl font-bold leading-snug text-slate-900 dark:text-white">
                  {story.title}
                </h2>

                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {story.paragraphs[0]}
                </p>

                <div className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                  <Users className="h-3.5 w-3.5" />
                  <span>{story.characters.join(" • ")}</span>
                </div>

                <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                  <Link
                    href={`/historias/${story.id}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-story px-4 py-2 text-xs font-bold text-white transition hover:bg-story-light"
                  >
                    {read ? "Reler Capítulo" : "Ler Capítulo"}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  {firstLesson && (
                    <Link
                      href={`/aulas/${firstLesson.id}`}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-tealbrand hover:text-tealbrand dark:border-slate-700 dark:text-slate-200 dark:hover:border-teal-400"
                    >
                      <Play className="h-3.5 w-3.5" />
                      1ª Aula ({firstLesson.lessonLabel})
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {filteredLessons.map((lesson) => {
            const done = completedLessonsSet.has(lesson.id);
            const phase = getPhaseById(lesson.phaseId);
            return (
              <Link
                key={lesson.id}
                href={`/aulas/${lesson.id}`}
                className={`group flex flex-col justify-between rounded-2xl border bg-white p-4 shadow-sm transition hover:border-tealbrand hover:shadow-md dark:bg-slate-900 ${
                  done
                    ? "border-emerald-300 dark:border-emerald-800"
                    : "border-slate-200 dark:border-slate-800"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white"
                      style={{ backgroundColor: phase?.accentColor ?? "#2C5E6B" }}
                    >
                      {lesson.lessonLabel}
                    </span>
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                      <Clock className="h-3 w-3" />
                      {formatHours(lesson.estimatedHours)}
                      {done && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
                    </div>
                  </div>
                  <div className="mt-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {lesson.weekLabel}
                  </div>
                  <h3 className="mt-1 font-display text-sm font-bold leading-snug text-slate-900 group-hover:text-tealbrand dark:text-white dark:group-hover:text-teal-300">
                    {lesson.title}
                  </h3>
                </div>
                <div className="mt-3 flex items-center justify-between text-[11px]">
                  <span className="font-medium text-slate-500 dark:text-slate-400">
                    {lesson.video.hasVerifiedVideo ? "✓ Vídeo verificado" : "Busca guiada"}
                  </span>
                  <span className="font-semibold text-tealbrand dark:text-teal-300">
                    Abrir →
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
