"use client";

import React, { useMemo, useState } from "react";
import {
  BookOpen,
  ExternalLink,
  Library,
  Search,
  Sparkles,
} from "lucide-react";
import { SOURCES, parseSourceUrls } from "@/lib/courseData";

export default function SourcesPage() {
  const [query, setQuery] = useState("");
  const [phaseFilter, setPhaseFilter] = useState("all");
  const [notebookFilter, setNotebookFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");

  const phases = useMemo(
    () => Array.from(new Set(SOURCES.map((s) => s.phase))),
    []
  );
  const notebooks = useMemo(
    () => Array.from(new Set(SOURCES.map((s) => s.suggestedNotebook))),
    []
  );
  const types = useMemo(
    () => Array.from(new Set(SOURCES.map((s) => s.type))),
    []
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SOURCES.filter((src) => {
      if (phaseFilter !== "all" && src.phase !== phaseFilter) return false;
      if (notebookFilter !== "all" && src.suggestedNotebook !== notebookFilter)
        return false;
      if (typeFilter !== "all" && src.type !== typeFilter) return false;
      if (!q) return true;
      return (
        src.title.toLowerCase().includes(q) ||
        src.id.toLowerCase().includes(q) ||
        src.week.toLowerCase().includes(q) ||
        src.notebookLmTip.toLowerCase().includes(q)
      );
    });
  }, [query, phaseFilter, notebookFilter, typeFilter]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="rounded-3xl bg-gradient-to-br from-navy via-[#203657] to-tealbrand p-6 text-white shadow-lg sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-teal-100">
          <Library className="h-3.5 w-3.5" />
          Curadoria Técnica • {SOURCES.length} Fontes Confiáveis
        </span>
        <h1 className="mt-3 font-display text-2xl font-bold sm:text-3xl">
          Fontes Oficiais & Guia NotebookLM
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-200 sm:text-base">
          Documentações primárias, papers originais do arXiv e normas internacionais organizadas
          para você montar seus <strong>4 Cadernos temáticos no NotebookLM</strong> junto com as
          apostilas <code>.md</code> baixadas da plataforma.
        </p>

        <div className="mt-5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {notebooks.map((nb) => {
            const count = SOURCES.filter((s) => s.suggestedNotebook === nb).length;
            return (
              <button
                key={nb}
                type="button"
                onClick={() =>
                  setNotebookFilter(notebookFilter === nb ? "all" : nb)
                }
                className={`rounded-xl border p-3 text-left text-xs transition ${
                  notebookFilter === nb
                    ? "border-teal-300 bg-white/20"
                    : "border-white/15 bg-white/10 hover:bg-white/15"
                }`}
              >
                <div className="flex items-center gap-1.5 font-bold text-white">
                  <BookOpen className="h-3.5 w-3.5 text-teal-200" />
                  <span className="truncate">{nb}</span>
                </div>
                <div className="mt-1 text-[11px] text-teal-100/80">
                  {count} fonte(s) recomendada(s)
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar fonte, código (ex.: F01), semana ou dica..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none focus:border-tealbrand focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={phaseFilter}
            onChange={(e) => setPhaseFilter(e.target.value)}
            aria-label="Filtrar por fase"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="all">Todas as Fases</option>
            {phases.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            aria-label="Filtrar por tipo"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="all">Todos os Tipos</option>
            {types.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
        Exibindo {filtered.length} de {SOURCES.length} fontes
      </div>

      {/* Source Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((src) => {
          const links = parseSourceUrls(src.url);
          return (
            <article
              key={src.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-navy px-2.5 py-0.5 text-[11px] font-bold text-white dark:bg-tealbrand">
                    {src.id}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {src.week}
                  </span>
                  <span className="rounded-full bg-tealbrand/10 px-2.5 py-0.5 text-[11px] font-medium text-tealbrand dark:bg-tealbrand/25 dark:text-teal-200">
                    {src.type}
                  </span>
                </div>

                <h2 className="mt-3 font-display text-base font-bold leading-snug text-slate-900 dark:text-white">
                  {src.title}
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {src.phase} • {src.suggestedNotebook}
                </p>

                <div className="mt-3 rounded-xl border border-story/20 bg-story/5 p-3 text-xs text-slate-700 dark:border-purple-900/50 dark:bg-purple-950/25 dark:text-slate-200">
                  <div className="flex items-center gap-1.5 font-bold text-story dark:text-purple-300">
                    <Sparkles className="h-3.5 w-3.5" />
                    Dica de importação no NotebookLM
                  </div>
                  <p className="mt-1 leading-relaxed">{src.notebookLmTip}</p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                {links.map((item, idx) =>
                  item.href ? (
                    <a
                      key={idx}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-tealbrand transition hover:border-tealbrand hover:bg-tealbrand/5 dark:border-slate-700 dark:bg-slate-800 dark:text-teal-300"
                    >
                      <span className="truncate max-w-[240px]">{item.label}</span>
                      <ExternalLink className="h-3 w-3 shrink-0" />
                    </a>
                  ) : (
                    <span
                      key={idx}
                      className="inline-flex items-center rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-200"
                    >
                      Referência editorial: {item.label}
                    </span>
                  )
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
