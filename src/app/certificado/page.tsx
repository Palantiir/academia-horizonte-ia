"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Circle,
  Eye,
  Lock,
  Printer,
  User,
} from "lucide-react";
import { QUIZZES_DATA } from "@/lib/courseData";
import { useProgress } from "@/context/ProgressContext";
import { CertificateSheet } from "@/components/CertificateSheet";

export default function CertificatePage() {
  const {
    state,
    isHydrated,
    averageQuizScore,
    certificateEligibility,
    setStudentName,
  } = useProgress();

  const [showPreview, setShowPreview] = useState(false);

  const isUnlocked = certificateEligibility.isEligible;
  const issuedAt = state.certificateIssuedAt ?? new Date().toISOString();
  const code = state.certificateCode ?? "HORIZONTE-IA-2026-0000";

  return (
    <div className="space-y-6">
      {/* Scoped A4 Landscape print rule ONLY for the certificate page */}
      <style jsx global>{`
        @media print {
          @page {
            size: A4 landscape;
            margin: 0;
          }
          .cert-page {
            break-after: page;
            page-break-after: always;
          }
          .cert-page:last-child {
            break-after: auto;
            page-break-after: auto;
          }
        }
      `}</style>

      {/* Screen Controls */}
      <section className="no-print rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                isUnlocked
                  ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                  : "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
              }`}
            >
              {isUnlocked ? (
                <>
                  <Award className="h-3.5 w-3.5" />
                  Certificado Desbloqueado!
                </>
              ) : (
                <>
                  <Lock className="h-3.5 w-3.5" />
                  Critérios Pendentes
                </>
              )}
            </span>
            <h1 className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white">
              Certificado Simbólico de Conclusão (A4 Paisagem)
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Desbloqueia ao concluir no mínimo <strong>80% das aulas (58/72)</strong> e obter
              aprovação (<strong>≥ 70%</strong>) nas <strong>4 Provas de Fase</strong> (ou na{" "}
              <strong>Prova Final</strong>).
            </p>
          </div>

          {isUnlocked && (
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-navy px-5 py-3 text-sm font-bold text-white shadow-md transition hover:bg-navy-light dark:bg-tealbrand dark:hover:bg-tealbrand-light"
            >
              <Printer className="h-4 w-4" />
              Baixar / Imprimir Certificado em PDF
            </button>
          )}
        </div>

        {/* Locked Checklist */}
        {isHydrated && !isUnlocked && (
          <div className="mt-6 space-y-3 border-t border-slate-100 pt-5 dark:border-slate-800">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              O que falta para desbloquear
            </h2>

            <div className="grid gap-3 md:grid-cols-2">
              <div
                className={`flex items-start gap-3 rounded-2xl border p-4 ${
                  certificateEligibility.lessonsRequirementMet
                    ? "border-emerald-300 bg-emerald-50/50 dark:border-emerald-800 dark:bg-emerald-950/20"
                    : "border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-800/50"
                }`}
              >
                {certificateEligibility.lessonsRequirementMet ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                ) : (
                  <Circle className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" />
                )}
                <div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    Mínimo de 58 aulas concluídas (80%)
                  </div>
                  <div className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                    Atual: {certificateEligibility.completedLessonsCount} /{" "}
                    {certificateEligibility.minLessonsRequired} aulas necessárias
                  </div>
                  <Link
                    href="/historias"
                    className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-tealbrand hover:underline dark:text-teal-300"
                  >
                    Continuar aulas <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>

              <div
                className={`flex items-start gap-3 rounded-2xl border p-4 ${
                  certificateEligibility.examsRequirementMet
                    ? "border-emerald-300 bg-emerald-50/50 dark:border-emerald-800 dark:bg-emerald-950/20"
                    : "border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-800/50"
                }`}
              >
                {certificateEligibility.examsRequirementMet ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                ) : (
                  <Circle className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" />
                )}
                <div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    4 Provas de Fase OU Prova Final (≥ 70%)
                  </div>
                  <div className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                    Provas de Fase aprovadas:{" "}
                    {certificateEligibility.phaseExamsPassedCount} /{" "}
                    {QUIZZES_DATA.phaseExams.length} • Prova Final:{" "}
                    {certificateEligibility.finalExamPassed
                      ? "Aprovada"
                      : "Pendente"}
                  </div>
                  <Link
                    href="/provas"
                    className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-tealbrand hover:underline dark:text-teal-300"
                  >
                    Ir para Provas <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => setShowPreview((v) => !v)}
                className="inline-flex items-center gap-2 rounded-xl border border-story/30 bg-story/5 px-4 py-2.5 text-xs font-bold text-story transition hover:bg-story/10 dark:border-purple-700 dark:bg-purple-950/30 dark:text-purple-200"
              >
                <Eye className="h-4 w-4" />
                {showPreview
                  ? "Ocultar Prévia"
                  : "Pré-visualizar Modelo (com marca d'água 'PRÉVIA')"}
              </button>
            </div>
          </div>
        )}

        {/* Unlocked Name Editor */}
        {isUnlocked && (
          <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-5 dark:border-slate-800 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label
                htmlFor="certificate-name"
                className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                <User className="h-3.5 w-3.5" />
                Nome Completo no Certificado
              </label>
              <input
                id="certificate-name"
                type="text"
                value={state.studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Digite seu nome completo exatamente como deseja no certificado"
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-900 outline-none focus:border-tealbrand focus:ring-2 focus:ring-tealbrand/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <Printer className="h-4 w-4" />
              Imprimir A4 Paisagem
            </button>
          </div>
        )}
      </section>

      {/* Render Certificate (Unlocked OR Preview) */}
      {(isUnlocked || showPreview) && (
        <CertificateSheet
          studentName={state.studentName}
          issuedAt={issuedAt}
          certificateCode={code}
          averageScore={averageQuizScore}
          isPreview={!isUnlocked}
        />
      )}
    </div>
  );
}
