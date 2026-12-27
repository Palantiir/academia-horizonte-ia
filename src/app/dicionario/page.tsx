"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookMarked,
  Briefcase,
  Check,
  Copy,
  Lightbulb,
  Search,
} from "lucide-react";
import {
  GLOSSARY,
  PHASES,
  formatWeekNumber,
  getLessonsByWeek,
  getPhaseById,
} from "@/lib/courseData";

export default function DictionaryPage() {
  const [query, setQuery] = useState("");
  const [phaseFilter, setPhaseFilter] = useState("all");
  const [weekFilter, setWeekFilter] = useState<string>("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const availableWeeks = useMemo(() => {
    const source =
      phaseFilter === "all"
        ? GLOSSARY
        : GLOSSARY.filter((t) => t.phaseId === phaseFilter);
    return Array.from(new Set(source.map((t) => t.weekNumber))).sort((a, b) => a - b);
  }, [phaseFilter]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GLOSSARY.filter((item) => {
      if (phaseFilter !== "all" && item.phaseId !== phaseFilter) return false;
      if (weekFilter !== "all" && item.weekNumber !== Number(weekFilter)) return false;
      if (!q) return true;
      return (
        item.term.toLowerCase().includes(q) ||
        item.simpleMeaning.toLowerCase().includes(q) ||
        item.analogy.toLowerCase().includes(q) ||
        item.interviewPitch.toLowerCase().includes(q)
      );
    });
  }, [query, phaseFilter, weekFilter]);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-gradient-to-br from-navy to-tealbrand p-6 text-white shadow-lg sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-teal-100">
          <BookMarked className="h-3.5 w-3.5" />
          Glossário Oficial • {GLOSSARY.length} Termos
        </span>
        <h1 className="mt-3 font-display text-2xl font-bold sm:text-3xl">
          Dicionário Técnico Traduzido
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-200 sm:text-base">
          Todo jargão da trilha traduzido em 3 camadas: explicação em 1 frase simples,
          analogia do dia a dia e a fala pronta para reuniões executivas e entrevistas de Gestor de IA.
        </p>
      </section>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar termo, analogia ou palavra-chave (ex.: RAG, RLS, vLLM, LGPD)..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none focus:border-tealbrand focus:bg-white focus:ring-2 focus:ring-tealbrand/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={phaseFilter}
            onChange={(e) => {
              setPhaseFilter(e.target.value);
              setWeekFilter("all");
            }}
            aria-label="Filtrar por fase"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-700 outline-none focus:border-tealbrand dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="all">Todas as Fases</option>
            {PHASES.map((phase) => (
              <option key={phase.id} value={phase.id}>
                Fase {phase.number}: {phase.shortName}
              </option>
            ))}
          </select>

          <select
            value={weekFilter}
            onChange={(e) => setWeekFilter(e.target.value)}
            aria-label="Filtrar por semana"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-700 outline-none focus:border-tealbrand dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="all">Todas as Semanas</option>
            {availableWeeks.map((w) => (
              <option key={w} value={String(w)}>
                Semana {formatWeekNumber(w)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
        Mostrando {filtered.length} de {GLOSSARY.length} termos
      </div>

      {/* Term Cards */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900">
          Nenhum termo encontrado com os filtros atuais.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((item) => {
            const phase = getPhaseById(item.phaseId);
            const firstLesson = getLessonsByWeek(item.weekNumber)[0];
            const isCopied = copiedId === item.id;

            return (
              <article
                key={item.id}
                className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="rounded-full px-2 py-0.5 text-[10px] font-bold text-white"
                        style={{ backgroundColor: phase?.accentColor ?? "#2C5E6B" }}
                      >
                        Fase {phase?.number ?? "?"}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        Semana {formatWeekNumber(item.weekNumber)}
                      </span>
                    </div>
                    <h2 className="mt-2 font-display text-lg font-bold text-slate-900 dark:text-white">
                      {item.term}
                    </h2>
                  </div>
                </div>

                <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                  {item.simpleMeaning}
                </p>

                <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50/75 p-3 dark:border-amber-900/50 dark:bg-amber-950/30">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                    <Lightbulb className="h-3.5 w-3.5" />
                    Analogia
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-amber-950 dark:text-amber-100">
                    {item.analogy}
                  </p>
                </div>

                <div className="mt-3 rounded-xl border border-story/20 bg-story/5 p-3 dark:border-indigo-900/50 dark:bg-indigo-950/30">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-story dark:text-indigo-300">
                      <Briefcase className="h-3.5 w-3.5" />
                      Fala de Entrevista
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(item.id, item.interviewPitch)}
                      className="inline-flex items-center gap-1 rounded-md border border-story/20 bg-white px-2 py-0.5 text-[11px] font-semibold text-story hover:bg-story/10 dark:border-indigo-800 dark:bg-slate-900 dark:text-indigo-200"
                    >
                      {isCopied ? (
                        <>
                          <Check className="h-3 w-3" /> Copiado
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" /> Copiar
                        </>
                      )}
                    </button>
                  </div>
                  <p className="mt-1.5 font-serif text-xs italic leading-relaxed text-slate-800 dark:text-slate-100 sm:text-sm">
                    “{item.interviewPitch}”
                  </p>
                </div>

                {firstLesson && (
                  <div className="mt-4 flex justify-end border-t border-slate-100 pt-3 dark:border-slate-800">
                    <Link
                      href={`/aulas/${firstLesson.id}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-tealbrand hover:underline dark:text-teal-300"
                    >
                      Estudar na {firstLesson.lessonLabel} (Sem. {formatWeekNumber(item.weekNumber)})
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
