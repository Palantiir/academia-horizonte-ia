"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award,
  BookMarked,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  ClipboardCheck,
  FileDown,
  Flame,
  GraduationCap,
  LayoutDashboard,
  Library,
  Menu,
  Moon,
  Sun,
  User,
  X,
} from "lucide-react";
import {
  PHASES,
  formatWeekNumber,
  getLessonById,
  getLessonsByWeek,
  getPhaseByWeek,
  getStoryById,
  getStoryByWeek,
  getWeeklyQuizByWeek,
} from "@/lib/courseData";
import { useProgress } from "@/context/ProgressContext";
import { GlossaryDrawer } from "@/components/GlossaryDrawer";
import { ProfileBackupModal } from "@/components/ProfileBackupModal";

const NAV_LINKS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/historias", label: "Aulas & História", icon: BookOpen },
  { href: "/dicionario", label: "Dicionário Traduzido", icon: BookMarked },
  { href: "/provas", label: "Provas & Simulados", icon: ClipboardCheck },
  { href: "/apostilas", label: "Apostilas (PDF / NotebookLM)", icon: FileDown },
  { href: "/fontes", label: "Fontes Oficiais", icon: Library },
  { href: "/certificado", label: "Certificado", icon: Award },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    state,
    completedLessonsSet,
    completedStoriesSet,
    overallProgressPercent,
    toggleTheme,
    isHydrated,
  } = useProgress();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [expandedPhases, setExpandedPhases] = useState<Record<string, boolean>>({
    "fase-1": true,
  });
  const [expandedWeeks, setExpandedWeeks] = useState<Record<number, boolean>>({
    1: true,
  });

  // Auto-expand active lesson or story in sidebar tree
  const activeContext = useMemo(() => {
    const lessonMatch = pathname.match(/^\/aulas\/([^/]+)/);
    if (lessonMatch) {
      const lesson = getLessonById(lessonMatch[1]);
      if (lesson) return { phaseId: lesson.phaseId, weekNumber: lesson.weekNumber };
    }
    const storyMatch = pathname.match(/^\/historias\/([^/]+)/);
    if (storyMatch) {
      const story = getStoryById(storyMatch[1]);
      if (story) return { phaseId: story.phaseId, weekNumber: story.weekNumber };
    }
    return null;
  }, [pathname]);

  useEffect(() => {
    if (!activeContext) return;
    setExpandedPhases((prev) => ({ ...prev, [activeContext.phaseId]: true }));
    setExpandedWeeks((prev) => ({ ...prev, [activeContext.weekNumber]: true }));
  }, [activeContext]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const currentTitle = useMemo(() => {
    if (pathname === "/") return "Dashboard de Progresso";
    if (pathname === "/historias") return "Aulas & História";
    if (pathname.startsWith("/historias/")) {
      const id = pathname.split("/")[2];
      const story = getStoryById(id);
      return story ? `${story.chapterLabel} • ${story.title}` : "Capítulo da História";
    }
    if (pathname.startsWith("/aulas/")) {
      const id = pathname.split("/")[2];
      const lesson = getLessonById(id);
      return lesson ? `${lesson.lessonLabel} • ${lesson.weekLabel}` : "Sala de Aula";
    }
    if (pathname.startsWith("/dicionario")) return "Dicionário Traduzido";
    if (pathname.startsWith("/provas")) return "Provas & Simulados";
    if (pathname.startsWith("/apostilas")) return "Central de Apostilas";
    if (pathname.startsWith("/fontes")) return "Fontes Oficiais & NotebookLM";
    if (pathname.startsWith("/certificado")) return "Certificado Simbólico";
    return "Academia Horizonte IA";
  }, [pathname]);

  const activePhase = activeContext ? getPhaseByWeek(activeContext.weekNumber) : undefined;

  const togglePhase = (phaseId: string) => {
    setExpandedPhases((prev) => ({ ...prev, [phaseId]: !prev[phaseId] }));
  };

  const toggleWeek = (weekNumber: number) => {
    setExpandedWeeks((prev) => ({ ...prev, [weekNumber]: !prev[weekNumber] }));
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-navy text-slate-100">
      {/* Brand */}
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-tealbrand text-white shadow-inner">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <div className="font-display text-sm font-bold tracking-tight text-white">
              Academia Horizonte IA
            </div>
            <div className="text-[11px] text-slate-300">
              Trilha 6 Meses • 216h
            </div>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="rounded-lg p-1 text-slate-300 hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Fechar menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Overall Progress */}
      <div className="border-b border-white/10 px-4 py-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-slate-300">Progresso Geral</span>
          <span className="font-bold text-teal-300">
            {isHydrated ? `${overallProgressPercent}%` : "—"}
          </span>
        </div>
        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
          <div
            className="h-full rounded-full bg-teal-400 transition-all duration-300"
            style={{ width: `${isHydrated ? overallProgressPercent : 0}%` }}
          />
        </div>
      </div>

      {/* Scrollable Navigation + Tree */}
      <div className="custom-scrollbar flex-1 overflow-y-auto px-3 py-3">
        <nav aria-label="Navegação principal" className="space-y-0.5">
          {NAV_LINKS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href ||
                  (item.href === "/historias" && pathname.startsWith("/historias/")) ||
                  (item.href !== "/historias" && pathname.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition ${
                  isActive
                    ? "bg-white/15 text-white shadow-sm"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0 text-teal-300" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Curriculum Tree */}
        <div className="mt-5 border-t border-white/10 pt-4">
          <div className="mb-2 px-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Trilha (4 Fases → 24 Semanas)
          </div>

          <div className="space-y-1.5">
            {PHASES.map((phase) => {
              const isPhaseOpen = Boolean(expandedPhases[phase.id]);
              return (
                <div key={phase.id} className="rounded-lg bg-white/[0.03]">
                  <button
                    type="button"
                    onClick={() => togglePhase(phase.id)}
                    className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-xs font-semibold text-slate-100 transition hover:bg-white/10"
                  >
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: phase.accentColor }}
                    />
                    <span className="flex-1 truncate">
                      F{phase.number}: {phase.shortName}
                    </span>
                    {isPhaseOpen ? (
                      <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    ) : (
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    )}
                  </button>

                  {isPhaseOpen && (
                    <div className="space-y-1 pb-2 pl-2 pr-1">
                      {phase.weeks.map((weekNum) => {
                        const isWeekOpen = Boolean(expandedWeeks[weekNum]);
                        const story = getStoryByWeek(weekNum);
                        const weekLessons = getLessonsByWeek(weekNum);
                        const quiz = getWeeklyQuizByWeek(weekNum);
                        const storyDone = story ? completedStoriesSet.has(story.id) : false;
                        const lessonsDone = weekLessons.filter((l) =>
                          completedLessonsSet.has(l.id)
                        ).length;
                        const quizPassed = quiz
                          ? Boolean(state.quizResults[quiz.id]?.passed)
                          : false;
                        const allDone = storyDone && lessonsDone === 3 && quizPassed;

                        return (
                          <div key={weekNum} className="rounded-md">
                            <button
                              type="button"
                              onClick={() => toggleWeek(weekNum)}
                              className="flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-left text-[11px] font-medium text-slate-200 transition hover:bg-white/10"
                            >
                              {allDone ? (
                                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                              ) : (
                                <Circle className="h-3 w-3 shrink-0 text-slate-500" />
                              )}
                              <span className="flex-1">
                                Semana {formatWeekNumber(weekNum)}
                              </span>
                              <span className="text-[10px] text-slate-400">
                                {lessonsDone}/3
                              </span>
                              {isWeekOpen ? (
                                <ChevronDown className="h-3 w-3 shrink-0 text-slate-400" />
                              ) : (
                                <ChevronRight className="h-3 w-3 shrink-0 text-slate-400" />
                              )}
                            </button>

                            {isWeekOpen && (
                              <div className="ml-3 space-y-0.5 border-l border-white/10 pl-2 pt-0.5">
                                {story && (
                                  <Link
                                    href={`/historias/${story.id}`}
                                    className={`flex items-center gap-1.5 rounded px-2 py-1 text-[11px] transition ${
                                      pathname === `/historias/${story.id}`
                                        ? "bg-story text-white"
                                        : "text-purple-200/90 hover:bg-white/10 hover:text-white"
                                    }`}
                                  >
                                    {storyDone ? (
                                      <CheckCircle2 className="h-3 w-3 shrink-0 text-emerald-400" />
                                    ) : (
                                      <BookOpen className="h-3 w-3 shrink-0 text-purple-300" />
                                    )}
                                    <span className="truncate">
                                      {story.chapterLabel}: História
                                    </span>
                                  </Link>
                                )}

                                {weekLessons.map((lesson) => {
                                  const done = completedLessonsSet.has(lesson.id);
                                  const active = pathname === `/aulas/${lesson.id}`;
                                  return (
                                    <Link
                                      key={lesson.id}
                                      href={`/aulas/${lesson.id}`}
                                      className={`flex items-center gap-1.5 rounded px-2 py-1 text-[11px] transition ${
                                        active
                                          ? "bg-tealbrand text-white"
                                          : "text-slate-300 hover:bg-white/10 hover:text-white"
                                      }`}
                                    >
                                      {done ? (
                                        <CheckCircle2 className="h-3 w-3 shrink-0 text-emerald-400" />
                                      ) : (
                                        <Circle className="h-2.5 w-2.5 shrink-0 text-slate-500" />
                                      )}
                                      <span className="truncate">
                                        {lesson.lessonLabel}
                                      </span>
                                    </Link>
                                  );
                                })}

                                {quiz && (
                                  <Link
                                    href={`/provas?quiz=${quiz.id}`}
                                    className="flex items-center gap-1.5 rounded px-2 py-1 text-[11px] text-amber-200/90 transition hover:bg-white/10 hover:text-white"
                                  >
                                    {quizPassed ? (
                                      <CheckCircle2 className="h-3 w-3 shrink-0 text-emerald-400" />
                                    ) : (
                                      <ClipboardCheck className="h-3 w-3 shrink-0 text-amber-300" />
                                    )}
                                    <span className="truncate">
                                      Prova Sem. {formatWeekNumber(weekNum)}
                                    </span>
                                  </Link>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer Quick Profile */}
      <div className="border-t border-white/10 p-3">
        <button
          type="button"
          onClick={() => setProfileOpen(true)}
          className="flex w-full items-center gap-2.5 rounded-xl bg-white/5 px-3 py-2 text-left text-xs transition hover:bg-white/10"
        >
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/15 text-white">
            <User className="h-3.5 w-3.5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate font-semibold text-white">
              {state.studentName.trim() || "Configurar Perfil"}
            </div>
            <div className="text-[10px] text-slate-400">
              Exportar / Importar Backup
            </div>
          </div>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#0B1120] dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="no-print fixed inset-y-0 left-0 z-30 hidden w-72 lg:block xl:w-80">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Wrapper */}
      <div className="flex min-h-screen flex-col lg:pl-72 xl:pl-80 print-main">
        {/* Top Header */}
        <header className="no-print sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur-md dark:border-slate-800 dark:bg-[#0F172A]/90 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
              aria-label="Abrir menu lateral"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <div className="truncate font-display text-sm font-bold text-slate-900 dark:text-white sm:text-base">
                {currentTitle}
              </div>
              {activePhase && (
                <div className="hidden truncate text-xs text-slate-500 dark:text-slate-400 sm:block">
                  {activePhase.name}
                </div>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <div
              className="hidden items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 sm:flex"
              title="Dias seguidos estudando"
            >
              <Flame className="h-3.5 w-3.5" />
              <span>{isHydrated ? state.streakCount : 0} dias</span>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Alternar tema claro e escuro"
              className="rounded-xl border border-slate-200 bg-white p-2 text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              {isHydrated && state.theme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setProfileOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <User className="h-4 w-4 text-tealbrand dark:text-teal-300" />
              <span className="hidden sm:inline">
                {state.studentName.trim()
                  ? state.studentName.trim().split(" ")[0]
                  : "Perfil & Backup"}
              </span>
            </button>
          </div>
        </header>

        {/* Page Body */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 print-main">
          {children}
        </main>
      </div>

      <GlossaryDrawer />
      <ProfileBackupModal isOpen={profileOpen} onClose={() => setProfileOpen(false)} />
    </div>
  );
}
