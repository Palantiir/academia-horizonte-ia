"use client";

import React, { useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Upload,
  User,
  X,
} from "lucide-react";
import { useProgress } from "@/context/ProgressContext";

interface ProfileBackupModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ProfileBackupModal({ isOpen, onClose }: ProfileBackupModalProps) {
  const { state, setStudentName, exportBackup, importBackup, completedLessonsCount, completedStoriesCount, passedQuizzesCount } =
    useProgress();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [feedback, setFeedback] = useState<{ kind: "ok" | "error"; message: string } | null>(
    null
  );

  if (!isOpen) return null;

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const result = importBackup(text);
      if (result.ok) {
        setFeedback({
          kind: "ok",
          message: "Backup importado com sucesso! Todo o progresso foi restaurado.",
        });
      } else {
        setFeedback({ kind: "error", message: result.error });
      }
    } catch {
      setFeedback({
        kind: "error",
        message: "Erro ao ler o arquivo selecionado.",
      });
    } finally {
      e.target.value = "";
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Perfil e Backup"
    >
      <div
        className="fixed inset-0 bg-slate-950/50 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy text-white dark:bg-tealbrand">
              <User className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Perfil & Backup de Segurança
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Salvo automaticamente no seu navegador (localStorage)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
            aria-label="Fechar modal de perfil"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-5">
          <div>
            <label
              htmlFor="student-name-input"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
            >
              Nome completo (usado no Certificado)
            </label>
            <input
              id="student-name-input"
              type="text"
              value={state.studentName}
              onChange={(e) => setStudentName(e.target.value)}
              placeholder="Ex.: Maria Silva Oliveira"
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-tealbrand focus:ring-2 focus:ring-tealbrand/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center dark:bg-slate-800/60">
            <div>
              <div className="font-display text-lg font-bold text-navy dark:text-white">
                {completedLessonsCount}/72
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Aulas</div>
            </div>
            <div>
              <div className="font-display text-lg font-bold text-story dark:text-indigo-300">
                {completedStoriesCount}/24
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Capítulos</div>
            </div>
            <div>
              <div className="font-display text-lg font-bold text-tealbrand dark:text-teal-300">
                {passedQuizzesCount}/29
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Provas</div>
            </div>
          </div>

          <div className="space-y-2.5 border-t border-slate-200 pt-4 dark:border-slate-800">
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Exporte um arquivo <code>.json</code> para levar suas aulas concluídas, notas,
              vídeos customizados e provas para outro navegador ou computador.
            </p>

            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={() => {
                  exportBackup();
                  setFeedback({
                    kind: "ok",
                    message: "Backup exportado! Guarde o arquivo .json em local seguro.",
                  });
                }}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-navy px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-light dark:bg-tealbrand dark:hover:bg-tealbrand-light"
              >
                <Download className="h-4 w-4" />
                Exportar Backup (.json)
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <Upload className="h-4 w-4" />
                Importar Backup (.json)
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={handleImportFile}
              />
            </div>

            {feedback && (
              <div
                className={`mt-2 flex items-start gap-2 rounded-xl p-3 text-xs ${
                  feedback.kind === "ok"
                    ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200"
                    : "bg-rose-50 text-rose-800 dark:bg-rose-950/50 dark:text-rose-200"
                }`}
              >
                {feedback.kind === "ok" ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                ) : (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                )}
                <span>{feedback.message}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
