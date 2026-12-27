"use client";

import React from "react";
import { Award, GraduationCap, ShieldCheck } from "lucide-react";
import { PHASES, TOTAL_HOURS, formatDatePtBr } from "@/lib/courseData";

interface CertificateSheetProps {
  studentName: string;
  issuedAt: string;
  certificateCode: string;
  averageScore: number | null;
  isPreview?: boolean;
}

export function CertificateSheet({
  studentName,
  issuedAt,
  certificateCode,
  averageScore,
  isPreview = false,
}: CertificateSheetProps) {
  const displayName = studentName.trim() || "Seu Nome Completo Aqui";

  return (
    <div className="space-y-8 print:space-y-0">
      {/* Page 1: Certificate Front (A4 Landscape) */}
      <section className="cert-page relative mx-auto flex min-h-[540px] w-full max-w-[1040px] flex-col justify-between overflow-hidden rounded-3xl border-[10px] border-navy bg-white p-8 text-slate-900 shadow-2xl sm:p-12 print:h-[210mm] print:w-[297mm] print:max-w-none print:rounded-none print:border-[10mm] print:p-[14mm] print:shadow-none">
        {/* Inner ornamental frame */}
        <div className="pointer-events-none absolute inset-3 rounded-2xl border-2 border-amber-500/50 print:inset-[5mm]" />

        {/* Watermark for Preview */}
        {isPreview && (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center overflow-hidden">
            <span className="-rotate-12 select-none font-display text-7xl font-black tracking-[0.25em] text-rose-600/15 sm:text-9xl">
              PRÉVIA
            </span>
          </div>
        )}

        {/* Top Emblem */}
        <div className="relative z-20 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy text-white">
              <GraduationCap className="h-7 w-7 text-amber-300" />
            </div>
            <div>
              <div className="font-display text-base font-extrabold tracking-tight text-navy">
                ACADEMIA HORIZONTE IA
              </div>
              <div className="text-[11px] font-semibold uppercase tracking-widest text-tealbrand">
                Trilha de Engenharia & Gestão de IA
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-amber-400/50 bg-amber-50 px-3.5 py-1.5 text-right">
            <div className="text-[10px] font-bold uppercase tracking-widest text-amber-800">
              Código Simbólico
            </div>
            <div className="font-mono text-xs font-bold text-navy">
              {isPreview ? "HORIZONTE-IA-2026-PREV" : certificateCode}
            </div>
          </div>
        </div>

        {/* Center Text */}
        <div className="relative z-20 my-8 text-center">
          <div className="text-xs font-bold uppercase tracking-[0.3em] text-tealbrand">
            Certificado Simbólico de Conclusão
          </div>

          <p className="mt-4 text-sm text-slate-600">
            Certificamos que
          </p>

          <h2 className="mx-auto mt-2 max-w-2xl border-b-2 border-navy/20 pb-2 font-serif text-3xl font-bold text-navy sm:text-5xl">
            {displayName}
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-slate-700 sm:text-base">
            concluiu com êxito a trilha autoguiada{" "}
            <strong className="text-navy">
              Engenharia & Gestão de Inteligência Artificial em Produção
            </strong>{" "}
            (6 meses • 4 fases • 24 semanas • 72 aulas • 24 capítulos narrativos), cumprindo
            a carga horária estimada de <strong>{TOTAL_HOURS} horas</strong>
            {averageScore !== null ? (
              <>
                {" "}
                com média geral de <strong>{averageScore}%</strong> nas avaliações.
              </>
            ) : (
              "."
            )}
          </p>
        </div>

        {/* Footer */}
        <div className="relative z-20 grid gap-4 border-t border-slate-200 pt-5 sm:grid-cols-3 sm:items-end">
          <div className="text-xs text-slate-600">
            <div className="font-bold text-navy">Data de Conclusão</div>
            <div className="mt-0.5">{formatDatePtBr(issuedAt)}</div>
          </div>

          <div className="flex flex-col items-center text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 text-amber-700">
              <Award className="h-5 w-5" />
            </div>
            <div className="mt-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Carga Horária: {TOTAL_HOURS}h
            </div>
          </div>

          <div className="text-xs text-slate-600 sm:text-right">
            <div className="flex items-center gap-1 font-bold text-navy sm:justify-end">
              <ShieldCheck className="h-4 w-4 text-tealbrand" />
              Nota de Transparência
            </div>
            <div className="mt-0.5 text-[11px] leading-snug text-slate-500">
              Certificado Simbólico de Conclusão de Trilha Autoguiada com Portfólio Prático.
            </div>
          </div>
        </div>
      </section>

      {/* Page 2: Back / Curriculum Matrix (A4 Landscape) */}
      <section className="cert-page print-page-break relative mx-auto w-full max-w-[1040px] overflow-hidden rounded-3xl border-[10px] border-tealbrand bg-white p-8 text-slate-900 shadow-xl sm:p-12 print:h-[210mm] print:w-[297mm] print:max-w-none print:rounded-none print:border-[10mm] print:p-[14mm] print:shadow-none">
        {isPreview && (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center overflow-hidden">
            <span className="-rotate-12 select-none font-display text-7xl font-black tracking-[0.25em] text-rose-600/15 sm:text-9xl">
              PRÉVIA
            </span>
          </div>
        )}

        <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 border-b-2 border-slate-200 pb-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-widest text-tealbrand">
              Conteúdo Programático & Portfólio Prático
            </div>
            <h3 className="mt-1 font-display text-2xl font-bold text-navy">
              Grade Curricular — 4 Fases ({TOTAL_HOURS} horas)
            </h3>
          </div>
          <div className="font-mono text-xs font-semibold text-slate-500">
            {isPreview ? "HORIZONTE-IA-2026-PREV" : certificateCode}
          </div>
        </div>

        <div className="relative z-20 mt-6 grid gap-4 md:grid-cols-2">
          {PHASES.map((phase) => (
            <div
              key={phase.id}
              className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white"
                  style={{ backgroundColor: phase.accentColor }}
                >
                  Fase {phase.number} • {phase.totalHours}h
                </span>
                <span className="text-[11px] font-semibold text-slate-500">
                  {phase.period}
                </span>
              </div>
              <h4 className="mt-2 font-display text-sm font-bold text-navy">
                {phase.name.replace(/^Fase \d+:\s*/, "")}
              </h4>
              <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600">
                {phase.objective}
              </p>
              <ul className="mt-3 space-y-1 text-[11px] text-slate-700">
                {phase.deliverables.map((d) => (
                  <li key={d} className="flex items-start gap-1.5">
                    <span
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: phase.accentColor }}
                    />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="relative z-20 mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 text-center text-[11px] text-slate-600">
          <strong>Observação de transparência:</strong> Este documento é um{" "}
          <em>Certificado Simbólico de Conclusão de Trilha Autoguiada com Portfólio Prático</em>,
          gerado localmente pela plataforma Academia Horizonte IA com base no progresso registrado
          pelo próprio estudante. Não possui caráter de diploma acadêmico regulamentado.
        </div>
      </section>
    </div>
  );
}
