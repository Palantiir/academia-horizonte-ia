"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  History,
  Play,
  RotateCcw,
  XCircle,
} from "lucide-react";
import {
  formatDatePtBr,
  getLessonsByPhase,
  getLessonsByWeek,
  getPhaseById,
} from "@/lib/courseData";
import { useProgress } from "@/context/ProgressContext";
import type { Quiz } from "@/types/course";

interface QuizRunnerProps {
  quiz: Quiz;
  onBack: () => void;
}

const OPTION_LETTERS = ["A", "B", "C", "D", "E"];

export function QuizRunner({ quiz, onBack }: QuizRunnerProps) {
  const { state, recordQuizAttempt } = useProgress();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, number>>({});
  const [confirmedQuestions, setConfirmedQuestions] = useState<Record<string, boolean>>({});
  const [isFinished, setIsFinished] = useState(false);

  const total = quiz.questions.length;
  const currentQuestion = quiz.questions[currentIndex];
  const selected = selectedOptions[currentQuestion.id];
  const confirmed = Boolean(confirmedQuestions[currentQuestion.id]);
  const confirmedCount = Object.keys(confirmedQuestions).length;
  const progressPercent = Math.round(((currentIndex + 1) / total) * 100);

  const record = state.quizResults[quiz.id];

  const correctCount = useMemo(
    () =>
      quiz.questions.reduce((acc, q) => {
        if (confirmedQuestions[q.id] && selectedOptions[q.id] === q.correctIndex) {
          return acc + 1;
        }
        return acc;
      }, 0),
    [quiz.questions, confirmedQuestions, selectedOptions]
  );

  const finalScore = total > 0 ? Math.round((correctCount / total) * 100) : 0;
  const passed = finalScore >= quiz.passingScore;

  const recommendedLessons = useMemo(() => {
    if (quiz.type === "weekly" && quiz.weekNumber) {
      return getLessonsByWeek(quiz.weekNumber);
    }
    if (quiz.type === "phase") {
      return getLessonsByPhase(quiz.phaseId).slice(0, 6);
    }
    return [];
  }, [quiz]);

  const handleSelect = (optionIndex: number) => {
    if (confirmed) return;
    setSelectedOptions((prev) => ({ ...prev, [currentQuestion.id]: optionIndex }));
  };

  const handleConfirm = () => {
    if (selected === undefined || confirmed) return;
    setConfirmedQuestions((prev) => ({ ...prev, [currentQuestion.id]: true }));
  };

  const handleFinish = () => {
    const answered = quiz.questions.filter((q) => confirmedQuestions[q.id]).length;
    if (answered < total) return;
    recordQuizAttempt(quiz.id, correctCount, total, quiz.passingScore);
    setIsFinished(true);
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setSelectedOptions({});
    setConfirmedQuestions({});
    setIsFinished(false);
  };

  const phase = getPhaseById(quiz.phaseId);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar para lista de provas
        </button>

        {record && (
          <div className="flex items-center gap-2 text-xs">
            <span
              className={`rounded-full px-3 py-1 font-bold ${
                record.passed
                  ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                  : "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
              }`}
            >
              Melhor nota: {record.bestScore}% {record.passed ? "(Aprovado)" : "(Em revisão)"}
            </span>
          </div>
        )}
      </div>

      {/* Quiz Title Card */}
      <div className="rounded-3xl bg-navy p-6 text-white shadow-lg">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full bg-white/15 px-3 py-0.5 font-bold">
            {quiz.type === "weekly"
              ? "Prova Semanal"
              : quiz.type === "phase"
              ? "Prova de Fechamento de Fase"
              : "Prova Final da Trilha"}
          </span>
          {phase && (
            <span className="rounded-full border border-white/20 px-2.5 py-0.5 text-slate-200">
              {phase.shortName}
            </span>
          )}
          <span className="rounded-full bg-tealbrand/80 px-2.5 py-0.5 font-semibold">
            Mínimo para aprovação: {quiz.passingScore}%
          </span>
        </div>
        <h1 className="mt-3 font-display text-xl font-bold sm:text-2xl">
          {quiz.title}
        </h1>
      </div>

      {/* Result Summary Screen */}
      {isFinished ? (
        <div className="space-y-6">
          <div
            className={`rounded-3xl border p-6 text-center shadow-sm sm:p-8 ${
              passed
                ? "border-emerald-300 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950/30"
                : "border-amber-300 bg-amber-50/70 dark:border-amber-800 dark:bg-amber-950/30"
            }`}
          >
            <div
              className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl ${
                passed
                  ? "bg-emerald-600 text-white"
                  : "bg-amber-500 text-white"
              }`}
            >
              {passed ? (
                <Award className="h-8 w-8" />
              ) : (
                <AlertTriangle className="h-8 w-8" />
              )}
            </div>

            <h2 className="mt-4 font-display text-2xl font-bold text-slate-900 dark:text-white">
              {passed
                ? "Aprovado! Excelente domínio técnico."
                : "Quase lá! Recomendamos revisar os conceitos."}
            </h2>

            <div className="mt-2 font-display text-5xl font-extrabold text-navy dark:text-white">
              {finalScore}%
            </div>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Você acertou <strong>{correctCount}</strong> de <strong>{total}</strong> questões
              (mínimo exigido: {quiz.passingScore}%).
            </p>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={handleRestart}
                className="inline-flex items-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-sm font-bold text-white hover:bg-navy-light dark:bg-tealbrand"
              >
                <RotateCcw className="h-4 w-4" />
                Refazer Prova
              </button>
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                Ver Todas as Provas
              </button>
            </div>
          </div>

          {/* Automatic Revision Recommendation when < 70% */}
          {!passed && recommendedLessons.length > 0 && (
            <div className="rounded-2xl border border-amber-200 bg-white p-5 shadow-sm dark:border-amber-900/50 dark:bg-slate-900">
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Recomendação Automática de Revisão
              </h3>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Antes de tentar novamente, revise estas aulas no Modo Simples e releia as analogias do dicionário:
              </p>
              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                {recommendedLessons.map((lesson) => (
                  <Link
                    key={lesson.id}
                    href={`/aulas/${lesson.id}`}
                    className="flex items-center gap-2.5 rounded-xl border border-slate-200 p-3 text-left transition hover:border-tealbrand hover:bg-tealbrand/5 dark:border-slate-800"
                  >
                    <Play className="h-4 w-4 shrink-0 text-tealbrand dark:text-teal-300" />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        {lesson.lessonLabel}
                      </div>
                      <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                        {lesson.title}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Review All Explanations */}
          <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Gabarito Comentado Completo
            </h3>
            {quiz.questions.map((q, idx) => {
              const chosen = selectedOptions[q.id];
              const isCorrect = chosen === q.correctIndex;
              return (
                <div
                  key={q.id}
                  className={`rounded-xl border p-4 text-sm ${
                    isCorrect
                      ? "border-emerald-200 bg-emerald-50/50 dark:border-emerald-900/50 dark:bg-emerald-950/20"
                      : "border-rose-200 bg-rose-50/50 dark:border-rose-900/50 dark:bg-rose-950/20"
                  }`}
                >
                  <div className="flex items-start gap-2 font-semibold text-slate-900 dark:text-white">
                    {isCorrect ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    ) : (
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                    )}
                    <span>
                      {idx + 1}. {q.question}
                    </span>
                  </div>
                  <p className="mt-2 pl-6 text-xs text-slate-700 dark:text-slate-300">
                    <strong>Correta ({OPTION_LETTERS[q.correctIndex]}):</strong>{" "}
                    {q.options[q.correctIndex]}
                  </p>
                  {!isCorrect && chosen !== undefined && (
                    <p className="mt-1 pl-6 text-xs text-rose-700 dark:text-rose-300">
                      Sua resposta ({OPTION_LETTERS[chosen]}): {q.options[chosen]}
                    </p>
                  )}
                  <p className="mt-2 pl-6 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    <strong>Por quê:</strong> {q.explanation}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Progress Bar + Free Navigation */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
              <span>
                Questão {currentIndex + 1} de {total}
              </span>
              <span>
                {confirmedCount}/{total} confirmadas
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-tealbrand transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {quiz.questions.map((q, idx) => {
                const isConf = Boolean(confirmedQuestions[q.id]);
                const isRight = isConf && selectedOptions[q.id] === q.correctIndex;
                const isCurrent = idx === currentIndex;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    className={`h-8 w-8 rounded-lg text-xs font-bold transition ${
                      isCurrent
                        ? "bg-navy text-white ring-2 ring-tealbrand/50 dark:bg-tealbrand"
                        : isConf
                        ? isRight
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300"
                          : "bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400"
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Question Card */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
            <h2 className="font-display text-lg font-bold leading-snug text-slate-900 dark:text-white sm:text-xl">
              {currentIndex + 1}. {currentQuestion.question}
            </h2>

            <div className="mt-5 space-y-3">
              {currentQuestion.options.map((opt, optIdx) => {
                const isSelected = selected === optIdx;
                const isCorrectOpt = optIdx === currentQuestion.correctIndex;

                let cardClasses =
                  "border-slate-200 bg-slate-50/70 hover:border-tealbrand hover:bg-tealbrand/5 dark:border-slate-700 dark:bg-slate-800/50 dark:hover:border-teal-500";
                if (confirmed) {
                  if (isCorrectOpt) {
                    cardClasses =
                      "border-emerald-500 bg-emerald-50 text-emerald-950 dark:border-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-100";
                  } else if (isSelected && !isCorrectOpt) {
                    cardClasses =
                      "border-rose-500 bg-rose-50 text-rose-950 dark:border-rose-600 dark:bg-rose-950/40 dark:text-rose-100";
                  } else {
                    cardClasses =
                      "border-slate-200 bg-slate-50/40 opacity-65 dark:border-slate-800 dark:bg-slate-900";
                  }
                } else if (isSelected) {
                  cardClasses =
                    "border-tealbrand bg-tealbrand/10 ring-2 ring-tealbrand/25 dark:border-teal-400 dark:bg-teal-950/40";
                }

                return (
                  <button
                    key={optIdx}
                    type="button"
                    disabled={confirmed}
                    onClick={() => handleSelect(optIdx)}
                    className={`flex w-full items-start gap-3 rounded-2xl border p-4 text-left text-sm transition ${cardClasses}`}
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                        confirmed && isCorrectOpt
                          ? "bg-emerald-600 text-white"
                          : confirmed && isSelected && !isCorrectOpt
                          ? "bg-rose-600 text-white"
                          : isSelected
                          ? "bg-tealbrand text-white"
                          : "bg-white text-slate-700 dark:bg-slate-700 dark:text-slate-200"
                      }`}
                    >
                      {OPTION_LETTERS[optIdx]}
                    </span>
                    <span className="pt-0.5 leading-relaxed">{opt}</span>
                  </button>
                );
              })}
            </div>

            {/* Instant Explanation Feedback */}
            {confirmed && (
              <div
                className={`mt-5 rounded-2xl border p-4 text-sm leading-relaxed ${
                  selected === currentQuestion.correctIndex
                    ? "border-emerald-200 bg-emerald-50 text-emerald-950 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-100"
                    : "border-rose-200 bg-rose-50 text-rose-950 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-100"
                }`}
              >
                <div className="flex items-center gap-2 font-bold">
                  {selected === currentQuestion.correctIndex ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      Resposta correta!
                    </>
                  ) : (
                    <>
                      <XCircle className="h-4 w-4 text-rose-600" />
                      Alternativa incorreta — a correta é{" "}
                      {OPTION_LETTERS[currentQuestion.correctIndex]}.
                    </>
                  )}
                </div>
                <p className="mt-1.5 text-xs sm:text-sm">
                  {currentQuestion.explanation}
                </p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Anterior
              </button>

              <div className="flex flex-wrap gap-2">
                {!confirmed ? (
                  <button
                    type="button"
                    disabled={selected === undefined}
                    onClick={handleConfirm}
                    className="rounded-xl bg-navy px-5 py-2.5 text-xs font-bold text-white transition hover:bg-navy-light disabled:cursor-not-allowed disabled:opacity-40 dark:bg-tealbrand"
                  >
                    Confirmar Resposta
                  </button>
                ) : confirmedCount === total ? (
                  <button
                    type="button"
                    onClick={handleFinish}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    <Award className="h-4 w-4" />
                    Ver Resultado Final
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      const nextUnanswered = quiz.questions.findIndex(
                        (q, i) => i > currentIndex && !confirmedQuestions[q.id]
                      );
                      if (nextUnanswered !== -1) {
                        setCurrentIndex(nextUnanswered);
                      } else if (currentIndex < total - 1) {
                        setCurrentIndex(currentIndex + 1);
                      } else {
                        const firstUnanswered = quiz.questions.findIndex(
                          (q) => !confirmedQuestions[q.id]
                        );
                        if (firstUnanswered !== -1) setCurrentIndex(firstUnanswered);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-tealbrand px-5 py-2.5 text-xs font-bold text-white hover:bg-tealbrand-light"
                  >
                    Próxima Questão
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Attempt History */}
      {record && record.attempts.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <History className="h-4 w-4" />
            Histórico de Tentativas ({record.attempts.length})
          </div>
          <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
            {record.attempts.map((att, i) => (
              <div key={i} className="flex items-center justify-between py-2 text-xs">
                <span className="text-slate-600 dark:text-slate-300">
                  {formatDatePtBr(att.date)}
                </span>
                <span className="text-slate-500 dark:text-slate-400">
                  {att.correctCount}/{att.totalQuestions} acertos
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 font-bold ${
                    att.passed
                      ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                      : "bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300"
                  }`}
                >
                  {att.score}%
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
