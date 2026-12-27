"use client";

import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import { findGlossaryTerm, getGlossaryByWeek } from "@/lib/courseData";
import type { GlossaryTerm } from "@/types/course";

interface DrawerState {
  isOpen: boolean;
  requestedLabel: string;
  term: GlossaryTerm | null;
  fallbackTerms: GlossaryTerm[];
  weekNumber?: number;
}

interface GlossaryDrawerContextValue {
  drawer: DrawerState;
  openTerm: (label: string, fallbackWeekNumber?: number) => void;
  openGlossaryEntry: (entry: GlossaryTerm) => void;
  closeDrawer: () => void;
}

const GlossaryDrawerContext = createContext<GlossaryDrawerContextValue | null>(null);

export function GlossaryDrawerProvider({ children }: { children: React.ReactNode }) {
  const [drawer, setDrawer] = useState<DrawerState>({
    isOpen: false,
    requestedLabel: "",
    term: null,
    fallbackTerms: [],
  });

  const openTerm = useCallback((label: string, fallbackWeekNumber?: number) => {
    const matched = findGlossaryTerm(label);
    const fallbackTerms = !matched && fallbackWeekNumber ? getGlossaryByWeek(fallbackWeekNumber) : [];
    setDrawer({
      isOpen: true,
      requestedLabel: label,
      term: matched,
      fallbackTerms,
      weekNumber: matched?.weekNumber ?? fallbackWeekNumber,
    });
  }, []);

  const openGlossaryEntry = useCallback((entry: GlossaryTerm) => {
    setDrawer({
      isOpen: true,
      requestedLabel: entry.term,
      term: entry,
      fallbackTerms: [],
      weekNumber: entry.weekNumber,
    });
  }, []);

  const closeDrawer = useCallback(() => {
    setDrawer((prev) => ({ ...prev, isOpen: false }));
  }, []);

  const value = useMemo(
    () => ({ drawer, openTerm, openGlossaryEntry, closeDrawer }),
    [drawer, openTerm, openGlossaryEntry, closeDrawer]
  );

  return (
    <GlossaryDrawerContext.Provider value={value}>
      {children}
    </GlossaryDrawerContext.Provider>
  );
}

export function useGlossaryDrawer(): GlossaryDrawerContextValue {
  const ctx = useContext(GlossaryDrawerContext);
  if (!ctx) {
    throw new Error("useGlossaryDrawer deve ser usado dentro de GlossaryDrawerProvider");
  }
  return ctx;
}
