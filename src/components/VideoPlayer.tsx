"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  PlaySquare,
  RotateCcw,
  Search,
  Settings2,
  Video,
  X,
} from "lucide-react";
import { useProgress } from "@/context/ProgressContext";
import { toYouTubeEmbedUrl } from "@/lib/courseData";
import type { Lesson } from "@/types/course";

interface VideoPlayerProps {
  lesson: Lesson;
}

export function VideoPlayer({ lesson }: VideoPlayerProps) {
  const { state, setCustomVideo } = useProgress();
  const [modalOpen, setModalOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const customVideoId = state.customVideos[lesson.id];
  const hasCustomVideo = Boolean(customVideoId);
  const hasVerifiedVideo =
    lesson.video.hasVerifiedVideo && Boolean(lesson.video.embedUrl);

  const embedSrc = hasCustomVideo
    ? toYouTubeEmbedUrl(customVideoId)
    : hasVerifiedVideo
    ? lesson.video.embedUrl!
    : null;

  const badgeLabel = hasCustomVideo
    ? "Vídeo Personalizado"
    : hasVerifiedVideo
    ? lesson.video.language
    : "Busca Guiada";

  const ytSearchPtUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
    lesson.video.youtubeSearchQueryPt
  )}`;
  const ytSearchEnUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
    lesson.video.youtubeSearchQueryEn
  )}`;
  const googleSearchUrl = `https://www.google.com/search?q=${encodeURIComponent(
    lesson.video.googleSearchQuery
  )}`;

  const handleSaveCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const res = setCustomVideo(lesson.id, inputValue);
    if (!res.ok) {
      setError(res.error ?? "Erro ao salvar vídeo.");
      return;
    }
    setError(null);
    setModalOpen(false);
    setInputValue("");
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleReset = () => {
    setCustomVideo(lesson.id, null);
    setError(null);
    setModalOpen(false);
  };

  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 shadow-md dark:border-slate-800">
        {/* Video Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-navy px-4 py-2.5 text-white">
          <div className="flex min-w-0 items-center gap-2 text-xs font-medium">
            <Video className="h-4 w-4 shrink-0 text-teal-300" />
            <span className="truncate">
              {hasCustomVideo
                ? "Vídeo personalizado pelo aluno"
                : hasVerifiedVideo
                ? lesson.video.title ?? lesson.title
                : "Videoaula complementar via busca resiliente"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                hasCustomVideo
                  ? "bg-purple-500/30 text-purple-100"
                  : hasVerifiedVideo
                  ? "bg-emerald-500/25 text-emerald-100"
                  : "bg-amber-500/25 text-amber-100"
              }`}
            >
              {badgeLabel}
            </span>
          </div>
        </div>

        {/* Player or Resilient Search Card */}
        {embedSrc ? (
          <div className="relative aspect-video w-full bg-black">
            <iframe
              src={embedSrc}
              title={lesson.video.title ?? lesson.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
              className="h-full w-full"
            />
          </div>
        ) : (
          <div className="flex aspect-video w-full flex-col items-center justify-center bg-gradient-to-br from-navy via-[#1E3354] to-tealbrand p-6 text-center text-white">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 backdrop-blur-sm">
              <PlaySquare className="h-7 w-7 text-teal-200" />
            </div>
            <h3 className="mt-4 max-w-md font-display text-lg font-bold">
              Nenhum link fixo pré-carregado para esta aula
            </h3>
            <p className="mt-2 max-w-lg text-xs leading-relaxed text-slate-200 sm:text-sm">
              Para garantir <strong>zero links quebrados</strong>, use os botões de busca
              abaixo para encontrar a melhor videoaula atualizada — e depois clique em{" "}
              <em>“Personalizar vídeo desta aula”</em> para incorporá-la aqui.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2.5">
              <a
                href={ytSearchPtUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-bold text-navy transition hover:bg-teal-50"
              >
                <Search className="h-3.5 w-3.5" />
                Buscar no YouTube (PT-BR)
                <ExternalLink className="h-3 w-3" />
              </a>
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/30 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
              >
                <Settings2 className="h-3.5 w-3.5" />
                Colar link do YouTube
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Action Buttons Always Visible Below Player */}
      <div className="flex flex-wrap items-center gap-2">
        <a
          href={ytSearchPtUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-rose-800 dark:hover:bg-rose-950/40 dark:hover:text-rose-300"
        >
          <Search className="h-3.5 w-3.5 text-rose-500" />
          Buscar videoaulas no YouTube (PT-BR)
          <ExternalLink className="h-3 w-3 opacity-70" />
        </a>

        <a
          href={ytSearchEnUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-tealbrand hover:bg-tealbrand/5 hover:text-tealbrand dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-teal-500 dark:hover:text-teal-300"
        >
          <Search className="h-3.5 w-3.5 text-tealbrand dark:text-teal-300" />
          Buscar no YouTube (EN)
          <ExternalLink className="h-3 w-3 opacity-70" />
        </a>

        <a
          href={googleSearchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-sky-300 hover:bg-sky-50 hover:text-sky-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-sky-700 dark:hover:text-sky-300"
        >
          <Search className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
          Buscar no Google
          <ExternalLink className="h-3 w-3 opacity-70" />
        </a>

        <button
          type="button"
          onClick={() => {
            setInputValue(customVideoId ? `https://www.youtube.com/watch?v=${customVideoId}` : "");
            setError(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border border-story/30 bg-story/5 px-3.5 py-2 text-xs font-semibold text-story transition hover:bg-story/10 dark:border-purple-700 dark:bg-purple-950/30 dark:text-purple-200"
        >
          <Settings2 className="h-3.5 w-3.5" />
          Personalizar vídeo desta aula
        </button>

        {hasCustomVideo && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 rounded-xl px-2.5 py-2 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restaurar padrão
          </button>
        )}

        {savedNotice && (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Vídeo salvo!
          </span>
        )}
      </div>

      {/* Customize Video Modal */}
      {modalOpen && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Personalizar vídeo da aula"
        >
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-[2px]"
            onClick={() => setModalOpen(false)}
          />
          <form
            onSubmit={handleSaveCustom}
            className="relative z-10 w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Personalizar vídeo ({lesson.lessonLabel})
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Cole qualquer URL do YouTube (<code>watch?v=...</code>, <code>youtu.be/...</code> ou <code>shorts/...</code>). O player salva automaticamente no seu navegador.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
                aria-label="Fechar"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4">
              <label
                htmlFor="custom-youtube-url"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                URL ou ID do YouTube
              </label>
              <input
                id="custom-youtube-url"
                type="text"
                value={inputValue}
                onChange={(e) => {
                  setInputValue(e.target.value);
                  setError(null);
                }}
                placeholder="https://www.youtube.com/watch?v=..."
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-tealbrand focus:ring-2 focus:ring-tealbrand/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              {error && (
                <p className="mt-2 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {error}
                </p>
              )}
            </div>

            <div className="mt-5 flex items-center justify-between gap-2">
              {hasCustomVideo ? (
                <button
                  type="button"
                  onClick={handleReset}
                  className="text-xs font-semibold text-slate-500 hover:text-rose-600 dark:text-slate-400"
                >
                  Remover vídeo salvo
                </button>
              ) : (
                <span />
              )}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-tealbrand px-4 py-2 text-xs font-bold text-white hover:bg-tealbrand-light"
                >
                  Salvar Vídeo
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
