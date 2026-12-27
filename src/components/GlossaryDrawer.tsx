"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Briefcase,
  Check,
  Copy,
  Lightbulb,
  MessageSquareText,
  X,
} from "lucide-react";
import { useGlossaryDrawer } from "@/context/GlossaryDrawerContext";
import { formatWeekNumber, getPhaseById } from "@/lib/courseData";

export function GlossaryDrawer() {
  const { drawer, closeDrawer, openGlossaryEntry } = useGlossaryDrawer();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
  }, [drawer.term?.id, drawer.isOpen]);

  useEffect(() => {
    if (!drawer.isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawer.isOpen, closeDrawer]);

  if (!drawer.isOpen) return null;

  const activeTerm = drawer.term;
  const phase = activeTerm ? getPhaseById(activeTerm.phaseId) : undefined;

  const handleCopyPitch = async () => {
    if (!activeTerm) return;
    try {
      await navigator.clipboard.writeText(activeTerm.interviewPitch);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Tradutor Técnico"
    >
      <div
        className="fixed inset-0 bg-slate-950/45 backdrop-blur-[2px] transition-opacity"
        onClick={closeDrawer}
      />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl dark:bg-slate-900">
        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5 dark:border-slate-800">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-tealbrand/10 px-2.5 py-0.5 text-xs font-semibold text-tealbrand dark:bg-tealbrand/25 dark:text-teal-200">
              <MessageSquareText className="h-3.5 w-3.5" />
              Tradutor Técnico
            </span>
            <h2 className="mt-2 font-display text-xl font-bold text-slate-900 dark:text-white">
              {activeTerm ? activeTerm.term : drawer.requestedLabel}
            </h2>
            {activeTerm && (
              <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                Semana {formatWeekNumber(activeTerm.weekNumber)}
                {phase ? ` • ${phase.shortName}` : ""}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Fechar tradutor técnico"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {activeTerm ? (
            <div className="space-y-4">
              {drawer.requestedLabel.toLowerCase() !== activeTerm.term.toLowerCase() && (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Exibindo definição relacionada a{" "}
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    “{drawer.requestedLabel}”
                  </span>
                </p>
              )}

              <section className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/60">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-tealbrand dark:text-teal-300">
                  <BookOpen className="h-4 w-4" />
                  Explicação em 1 frase simples
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-800 dark:text-slate-100">
                  {activeTerm.simpleMeaning}
                </p>
              </section>

              <section className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-900/50 dark:bg-amber-950/30">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                  <Lightbulb className="h-4 w-4" />
                  Analogia do dia a dia
                </div>
                <p className="mt-2 text-sm leading-relaxed text-amber-950 dark:text-amber-100">
                  {activeTerm.analogy}
                </p>
              </section>

              <section className="rounded-xl border border-story/20 bg-story/5 p-4 dark:border-indigo-900/50 dark:bg-indigo-950/30">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-story dark:text-indigo-300">
                    <Briefcase className="h-4 w-4" />
                    Como falar numa entrevista
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyPitch}
                    className="inline-flex items-center gap-1 rounded-md border border-story/20 bg-white px-2 py-1 text-xs font-medium text-story hover:bg-story/10 dark:border-indigo-800 dark:bg-slate-900 dark:text-indigo-200"
                  >
                    {copied ? (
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
                <p className="mt-2 font-serif text-sm italic leading-relaxed text-slate-800 dark:text-slate-100">
                  “{activeTerm.interviewPitch}”
                </p>
              </section>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
                O termo <strong>“{drawer.requestedLabel}”</strong> não possui um verbete isolado nos
                44 conceitos principais do dicionário, mas faz parte dos conceitos estudados nesta
                semana.
              </div>

              {drawer.fallbackTerms.length > 0 && (
                <div>
                  <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Termos desta semana ({drawer.weekNumber ? `Sem. ${formatWeekNumber(drawer.weekNumber)}` : ""})
                  </h3>
                  <div className="space-y-2">
                    {drawer.fallbackTerms.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => openGlossaryEntry(item)}
                        className="w-full rounded-xl border border-slate-200 p-3 text-left transition hover:border-tealbrand hover:bg-tealbrand/5 dark:border-slate-800 dark:hover:border-teal-500 dark:hover:bg-teal-950/30"
                      >
                        <div className="text-sm font-semibold text-slate-900 dark:text-white">
                          {item.term}
                        </div>
                        <div className="mt-0.5 line-clamp-2 text-xs text-slate-600 dark:text-slate-400">
                          {item.simpleMeaning}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="border-t border-slate-200 px-6 py-4 dark:border-slate-800">
          <Link
            href="/dicionario"
            onClick={closeDrawer}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-navy px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-light dark:bg-tealbrand dark:hover:bg-tealbrand-light"
          >
            <BookOpen className="h-4 w-4" />
            Abrir Dicionário Traduzido Completo (44 termos)
          </Link>
        </div>
      </aside>
    </div>
  );
}
