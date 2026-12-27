"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  BookOpen,
  Briefcase,
  CheckSquare,
  Download,
  FileDown,
  FileText,
  GraduationCap,
  Library,
  Lightbulb,
  Printer,
} from "lucide-react";
import {
  ALL_WEEKS,
  PHASES,
  formatHours,
  formatWeekNumber,
  generateHandoutMarkdown,
  getGlossaryByWeek,
  getLessonsByWeek,
  getPhaseById,
  getPhaseByWeek,
  getSourcesByWeek,
  getStoryByWeek,
  getWeeklyQuizByWeek,
  parseSourceUrls,
  type HandoutScope,
} from "@/lib/courseData";
import { useProgress } from "@/context/ProgressContext";

function HandoutsContent() {
  const searchParams = useSearchParams();
  const { state } = useProgress();

  const [scopeType, setScopeType] = useState<"week" | "phase">("week");
  const [weekNumber, setWeekNumber] = useState<number>(1);
  const [phaseId, setPhaseId] = useState<string>("fase-1");

  useEffect(() => {
    const paramWeek = Number(searchParams.get("week"));
    const paramPhase = searchParams.get("phase");
    if (paramPhase && PHASES.some((p) => p.id === paramPhase)) {
      setScopeType("phase");
      setPhaseId(paramPhase);
    } else if (paramWeek >= 1 && paramWeek <= 24) {
      setScopeType("week");
      setWeekNumber(paramWeek);
    }
  }, [searchParams]);

  const scope: HandoutScope = useMemo(
    () =>
      scopeType === "week"
        ? { type: "week", weekNumber }
        : { type: "phase", phaseId },
    [scopeType, weekNumber, phaseId]
  );

  const selectedPhase =
    scopeType === "phase" ? getPhaseById(phaseId) : getPhaseByWeek(weekNumber);

  const weeksToRender = useMemo(
    () => (scopeType === "week" ? [weekNumber] : selectedPhase?.weeks ?? []),
    [scopeType, weekNumber, selectedPhase]
  );

  const totalHoursInScope = useMemo(
    () =>
      weeksToRender.reduce(
        (acc, w) => acc + getLessonsByWeek(w).reduce((s, l) => s + l.estimatedHours, 0),
        0
      ),
    [weeksToRender]
  );

  const handleDownloadMarkdown = () => {
    const md = generateHandoutMarkdown(scope, state.studentName);
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download =
      scopeType === "week"
        ? `academia-horizonte-semana-${formatWeekNumber(weekNumber)}.md`
        : `academia-horizonte-${phaseId}.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Screen-only Controls */}
      <section className="no-print space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-tealbrand/10 px-3 py-1 text-xs font-bold text-tealbrand dark:bg-tealbrand/25 dark:text-teal-200">
            <FileDown className="h-3.5 w-3.5" />
            Central de Apostilas (PDF + NotebookLM)
          </span>
          <h1 className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white">
            Gere sua Apostila Completa
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Combina automaticamente capa, capítulo da história, aulas (Modo Simples e Diretoria),
            glossário traduzido, fontes oficiais e checklist do laboratório.
          </p>
        </div>

        <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 dark:border-slate-800 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setScopeType("week")}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  scopeType === "week"
                    ? "bg-white text-navy shadow-sm dark:bg-slate-900 dark:text-white"
                    : "text-slate-600 dark:text-slate-400"
                }`}
              >
                Por Semana (01–24)
              </button>
              <button
                type="button"
                onClick={() => setScopeType("phase")}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  scopeType === "phase"
                    ? "bg-white text-navy shadow-sm dark:bg-slate-900 dark:text-white"
                    : "text-slate-600 dark:text-slate-400"
                }`}
              >
                Fase Inteira (1–4)
              </button>
            </div>

            {scopeType === "week" ? (
              <select
                value={weekNumber}
                onChange={(e) => setWeekNumber(Number(e.target.value))}
                aria-label="Selecionar semana da apostila"
                className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                {ALL_WEEKS.map((w) => {
                  const st = getStoryByWeek(w);
                  return (
                    <option key={w} value={w}>
                      Semana {formatWeekNumber(w)} — {st?.title ?? ""}
                    </option>
                  );
                })}
              </select>
            ) : (
              <select
                value={phaseId}
                onChange={(e) => setPhaseId(e.target.value)}
                aria-label="Selecionar fase da apostila"
                className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                {PHASES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.totalHours}h)
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handlePrintPdf}
              className="inline-flex items-center gap-2 rounded-xl bg-navy px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-navy-light dark:bg-tealbrand dark:hover:bg-tealbrand-light"
            >
              <Printer className="h-4 w-4" />
              Baixar / Imprimir Apostila em PDF
            </button>
            <button
              type="button"
              onClick={handleDownloadMarkdown}
              className="inline-flex items-center gap-2 rounded-xl border border-story/30 bg-story px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-story-light"
            >
              <Download className="h-4 w-4" />
              Baixar Apostila em Markdown (.md) para NotebookLM
            </button>
          </div>
        </div>
      </section>

      {/* Printable Handout Document */}
      <article className="space-y-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-10 print:rounded-none print:border-0 print:p-6 print:shadow-none">
        {/* Cover */}
        <div
          className="print-avoid-break rounded-2xl p-8 text-white sm:p-10"
          style={{
            background: `linear-gradient(135deg, #1B2A4A 0%, ${
              selectedPhase?.accentColor ?? "#2C5E6B"
            } 100%)`,
          }}
        >
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-teal-200">
            <GraduationCap className="h-4 w-4" />
            Academia Horizonte IA • Apostila Didática
          </div>
          <h2 className="mt-4 font-display text-3xl font-extrabold leading-tight sm:text-4xl">
            {scopeType === "week"
              ? `Semana ${formatWeekNumber(weekNumber)}`
              : selectedPhase?.name}
          </h2>
          {scopeType === "week" && getStoryByWeek(weekNumber) && (
            <p className="mt-2 font-serif text-xl text-teal-100">
              {getStoryByWeek(weekNumber)!.title}
            </p>
          )}
          {selectedPhase && (
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-100/90">
              {selectedPhase.objective}
            </p>
          )}
          <div className="mt-6 flex flex-wrap gap-3 text-xs font-semibold">
            <span className="rounded-full bg-white/15 px-3 py-1">
              {weeksToRender.length} semana(s)
            </span>
            <span className="rounded-full bg-white/15 px-3 py-1">
              Carga horária: {formatHours(totalHoursInScope)}
            </span>
            {state.studentName.trim() && (
              <span className="rounded-full bg-white/15 px-3 py-1">
                Aluno(a): {state.studentName.trim()}
              </span>
            )}
          </div>
        </div>

        {/* Weeks Content */}
        {weeksToRender.map((w, weekIdx) => {
          const story = getStoryByWeek(w);
          const weekLessons = getLessonsByWeek(w);
          const weekGlossary = getGlossaryByWeek(w);
          const weekSources = getSourcesByWeek(w);
          const quiz = getWeeklyQuizByWeek(w);

          return (
            <section
              key={w}
              className={`space-y-6 ${weekIdx > 0 ? "print-page-break border-t border-slate-200 pt-8 dark:border-slate-800" : ""}`}
            >
              <div className="border-b-2 border-navy pb-2 dark:border-tealbrand">
                <h3 className="font-display text-2xl font-bold text-navy dark:text-white">
                  Semana {formatWeekNumber(w)}
                </h3>
              </div>

              {/* Story */}
              {story && (
                <div className="print-avoid-break rounded-2xl border border-story/25 bg-story/[0.04] p-6 dark:border-purple-900/50 dark:bg-purple-950/20">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-story dark:text-purple-300">
                    <BookOpen className="h-4 w-4" />
                    {story.chapterLabel} — Saga da Empresa Horizonte
                  </div>
                  <h4 className="mt-2 font-serif text-xl font-bold text-slate-900 dark:text-white">
                    {story.title}
                  </h4>
                  <div className="mt-3 space-y-3 font-serif text-sm leading-7 text-slate-800 dark:text-slate-200">
                    {story.paragraphs.map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                  <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-950 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-100">
                    <strong>Analogia para Nunca Esquecer:</strong> {story.analogy}
                  </div>
                </div>
              )}

              {/* Lessons */}
              <div className="space-y-4">
                {weekLessons.map((lesson) => (
                  <div
                    key={lesson.id}
                    className="print-avoid-break rounded-2xl border border-slate-200 p-5 dark:border-slate-800"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full bg-tealbrand px-2.5 py-0.5 text-xs font-bold text-white">
                        {lesson.lessonLabel} • {formatHours(lesson.estimatedHours)}
                      </span>
                      <span className="text-[11px] font-medium text-slate-500">
                        {lesson.weekLabel}
                      </span>
                    </div>
                    <h4 className="mt-2 font-display text-lg font-bold text-slate-900 dark:text-white">
                      {lesson.title}
                    </h4>

                    <div className="mt-3 grid gap-4 md:grid-cols-2">
                      <div className="space-y-2 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
                        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-tealbrand dark:text-teal-300">
                          <FileText className="h-3.5 w-3.5" />
                          Modo Simples
                        </div>
                        <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                          {lesson.simpleMode.explanation}
                        </p>
                        <div className="rounded-lg bg-amber-50 p-2.5 text-[11px] text-amber-950 dark:bg-amber-950/40 dark:text-amber-100">
                          <Lightbulb className="mr-1 inline h-3.5 w-3.5" />
                          <strong>Exemplo:</strong> {lesson.simpleMode.dailyExample}
                        </div>
                        <div className="text-[11px] text-slate-600 dark:text-slate-300">
                          <strong>Mini-exercício:</strong> {lesson.simpleMode.miniExercise}
                        </div>
                      </div>

                      <div className="space-y-2 rounded-xl bg-navy/[0.03] p-4 dark:bg-indigo-950/25">
                        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-navy dark:text-indigo-300">
                          <Briefcase className="h-3.5 w-3.5" />
                          Modo Diretoria
                        </div>
                        <ul className="space-y-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                          {lesson.boardMode.bullets.map((b, idx) => (
                            <li key={idx}>• {b}</li>
                          ))}
                        </ul>
                        <div className="rounded-lg border border-tealbrand/25 bg-white p-2.5 text-[11px] font-semibold text-navy dark:bg-slate-900 dark:text-teal-200">
                          Entregável: {lesson.boardMode.expectedDeliverable}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Glossary */}
              {weekGlossary.length > 0 && (
                <div className="print-avoid-break rounded-2xl border border-slate-200 p-5 dark:border-slate-800">
                  <h4 className="font-display text-base font-bold text-navy dark:text-white">
                    Glossário Traduzido — Semana {formatWeekNumber(w)}
                  </h4>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {weekGlossary.map((t) => (
                      <div
                        key={t.id}
                        className="rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800/60"
                      >
                        <div className="font-bold text-slate-900 dark:text-white">
                          {t.term}
                        </div>
                        <p className="mt-1 text-slate-600 dark:text-slate-300">
                          {t.simpleMeaning}
                        </p>
                        <p className="mt-1 italic text-amber-800 dark:text-amber-300">
                          Analogia: {t.analogy}
                        </p>
                        <p className="mt-1 text-story dark:text-indigo-300">
                          Entrevista: “{t.interviewPitch}”
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Sources */}
              {weekSources.length > 0 && (
                <div className="print-avoid-break rounded-2xl border border-slate-200 p-5 dark:border-slate-800">
                  <div className="flex items-center gap-2 font-display text-base font-bold text-navy dark:text-white">
                    <Library className="h-4 w-4 text-tealbrand" />
                    Fontes Oficiais Recomendadas
                  </div>
                  <ul className="mt-3 space-y-2 text-xs">
                    {weekSources.map((src) => {
                      const urls = parseSourceUrls(src.url);
                      return (
                        <li
                          key={src.id}
                          className="rounded-lg bg-slate-50 p-2.5 dark:bg-slate-800/60"
                        >
                          <div className="font-bold text-slate-900 dark:text-white">
                            {src.id} — {src.title}{" "}
                            <span className="font-normal text-slate-500">({src.type})</span>
                          </div>
                          <div className="mt-0.5 flex flex-wrap gap-2 text-tealbrand dark:text-teal-300">
                            {urls.map((u, i) =>
                              u.href ? (
                                <a
                                  key={i}
                                  href={u.href}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="underline"
                                >
                                  {u.href}
                                </a>
                              ) : (
                                <span key={i} className="text-slate-600 dark:text-slate-400">
                                  {u.label}
                                </span>
                              )
                            )}
                          </div>
                          <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                            NotebookLM: {src.notebookLmTip}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              {/* Checklist */}
              <div className="print-avoid-break rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 dark:border-emerald-900/50 dark:bg-emerald-950/20">
                <div className="flex items-center gap-2 font-display text-base font-bold text-emerald-900 dark:text-emerald-200">
                  <CheckSquare className="h-4 w-4" />
                  Checklist do Laboratório — Semana {formatWeekNumber(w)}
                </div>
                <ul className="mt-3 space-y-1.5 text-xs text-slate-800 dark:text-slate-200">
                  {story && <li>☐ Ler {story.chapterLabel}: {story.title}</li>}
                  {weekLessons.map((lesson) => (
                    <React.Fragment key={lesson.id}>
                      <li>☐ Concluir {lesson.lessonLabel}: {lesson.title}</li>
                      <li className="pl-4 text-slate-600 dark:text-slate-400">
                        ☐ Entregável: {lesson.boardMode.expectedDeliverable}
                      </li>
                    </React.Fragment>
                  ))}
                  {quiz && (
                    <li>
                      ☐ Aprovar na {quiz.title} (nota mínima {quiz.passingScore}%)
                    </li>
                  )}
                </ul>
              </div>
            </section>
          );
        })}
      </article>
    </div>
  );
}

export default function HandoutsPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
          Carregando gerador de apostilas...
        </div>
      }
    >
      <HandoutsContent />
    </Suspense>
  );
}
