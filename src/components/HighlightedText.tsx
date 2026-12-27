"use client";

import React, { useMemo } from "react";
import { buildInlineGlossarySegments } from "@/lib/courseData";
import { useGlossaryDrawer } from "@/context/GlossaryDrawerContext";

interface HighlightedTextProps {
  text: string;
  weekNumber?: number;
  className?: string;
}

export function HighlightedText({ text, weekNumber, className }: HighlightedTextProps) {
  const { openGlossaryEntry } = useGlossaryDrawer();

  const segments = useMemo(() => buildInlineGlossarySegments(text), [text]);

  return (
    <span className={className}>
      {segments.map((segment, index) => {
        if (!segment.term) {
          return <React.Fragment key={index}>{segment.text}</React.Fragment>;
        }
        const matchedTerm = segment.term;
        return (
          <button
            key={`${matchedTerm.id}-${index}`}
            type="button"
            onClick={() => openGlossaryEntry(matchedTerm)}
            title={`Ver tradução de "${matchedTerm.term}"${weekNumber ? ` (Sem. ${weekNumber})` : ""}`}
            className="inline rounded-sm border-b border-dashed border-tealbrand/80 px-0.5 font-medium text-tealbrand-dark transition hover:bg-tealbrand/10 dark:border-teal-400 dark:text-teal-300 dark:hover:bg-teal-900/40"
          >
            {segment.text}
          </button>
        );
      })}
    </span>
  );
}
