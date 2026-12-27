import phasesJson from "@/data/phases.json";
import storiesJson from "@/data/stories.json";
import lessonsJson from "@/data/lessons.json";
import glossaryJson from "@/data/glossary.json";
import quizzesJson from "@/data/quizzes.json";
import sourcesJson from "@/data/sources.json";
import type {
  CourseSource,
  GlossaryTerm,
  Lesson,
  Phase,
  Quiz,
  QuizzesDataset,
  StoryChapter,
} from "@/types/course";

export const PHASES: Phase[] = phasesJson as Phase[];
export const STORIES: StoryChapter[] = storiesJson as StoryChapter[];
export const LESSONS: Lesson[] = lessonsJson as Lesson[];
export const GLOSSARY: GlossaryTerm[] = glossaryJson as GlossaryTerm[];
export const QUIZZES_DATA: QuizzesDataset = quizzesJson as QuizzesDataset;
export const ALL_QUIZZES: Quiz[] = [
  ...QUIZZES_DATA.weeklyQuizzes,
  ...QUIZZES_DATA.phaseExams,
  QUIZZES_DATA.finalExam,
];
export const SOURCES: CourseSource[] = sourcesJson as CourseSource[];

export const TOTAL_LESSONS = LESSONS.length;
export const TOTAL_STORIES = STORIES.length;
export const TOTAL_QUIZZES = ALL_QUIZZES.length;
export const TOTAL_HOURS = LESSONS.reduce((sum, l) => sum + l.estimatedHours, 0);
export const CERTIFICATE_MIN_LESSONS = Math.ceil(TOTAL_LESSONS * 0.8); // 58/72
export const ALL_WEEKS = Array.from({ length: 24 }, (_, i) => i + 1);

export function getPhaseById(phaseId: string): Phase | undefined {
  return PHASES.find((p) => p.id === phaseId);
}

export function getPhaseByWeek(weekNumber: number): Phase | undefined {
  return PHASES.find((p) => p.weeks.includes(weekNumber));
}

export function getStoryById(storyId: string): StoryChapter | undefined {
  return STORIES.find((s) => s.id === storyId);
}

export function getStoryByWeek(weekNumber: number): StoryChapter | undefined {
  return STORIES.find((s) => s.weekNumber === weekNumber);
}

export function getLessonById(lessonId: string): Lesson | undefined {
  return LESSONS.find((l) => l.id === lessonId);
}

export function getLessonsByWeek(weekNumber: number): Lesson[] {
  return LESSONS.filter((l) => l.weekNumber === weekNumber).sort(
    (a, b) => a.lessonNumber - b.lessonNumber
  );
}

export function getLessonsByPhase(phaseId: string): Lesson[] {
  return LESSONS.filter((l) => l.phaseId === phaseId).sort(
    (a, b) => a.lessonNumber - b.lessonNumber
  );
}

export function getAdjacentLessons(lessonId: string): {
  previous: Lesson | null;
  next: Lesson | null;
} {
  const index = LESSONS.findIndex((l) => l.id === lessonId);
  if (index === -1) return { previous: null, next: null };
  return {
    previous: index > 0 ? LESSONS[index - 1] : null,
    next: index < LESSONS.length - 1 ? LESSONS[index + 1] : null,
  };
}

export function getAdjacentStories(storyId: string): {
  previous: StoryChapter | null;
  next: StoryChapter | null;
} {
  const index = STORIES.findIndex((s) => s.id === storyId);
  if (index === -1) return { previous: null, next: null };
  return {
    previous: index > 0 ? STORIES[index - 1] : null,
    next: index < STORIES.length - 1 ? STORIES[index + 1] : null,
  };
}

export function getQuizById(quizId: string): Quiz | undefined {
  return ALL_QUIZZES.find((q) => q.id === quizId);
}

export function getWeeklyQuizByWeek(weekNumber: number): Quiz | undefined {
  return QUIZZES_DATA.weeklyQuizzes.find((q) => q.weekNumber === weekNumber);
}

export function getPhaseExamByPhase(phaseId: string): Quiz | undefined {
  return QUIZZES_DATA.phaseExams.find((q) => q.phaseId === phaseId);
}

export function getGlossaryByWeek(weekNumber: number): GlossaryTerm[] {
  return GLOSSARY.filter((t) => t.weekNumber === weekNumber);
}

export function getGlossaryByPhase(phaseId: string): GlossaryTerm[] {
  return GLOSSARY.filter((t) => t.phaseId === phaseId);
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[()[\]{}]/g, " ")
    .replace(/[+&/,.:;!?'"–—-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const STOPWORDS = new Set([
  "de",
  "do",
  "da",
  "dos",
  "das",
  "em",
  "no",
  "na",
  "nos",
  "nas",
  "e",
  "ou",
  "vs",
  "for",
  "of",
  "the",
  "a",
  "o",
  "por",
  "para",
  "com",
  "sem",
]);

const MANUAL_ALIAS_MAP: Record<string, string> = {
  rag: "term-01",
  "lost in the middle": "term-02",
  chunking: "term-03",
  "parsing estruturado": "term-04",
  "contextual retrieval": "term-05",
  "busca vetorial": "term-06",
  embeddings: "term-06",
  "bm25 lexical": "term-07",
  bm25: "term-07",
  "busca lexical": "term-07",
  "busca hibrida": "term-08",
  rrf: "term-08",
  reranking: "term-09",
  "cross encoder": "term-09",
  hnsw: "term-10",
  ivfflat: "term-10",
  "prompt injection": "term-11",
  "token jwt": "term-12",
  jwt: "term-12",
  rbac: "term-13",
  "row level security rls": "term-14",
  "row level security": "term-14",
  rls: "term-14",
  "pre filtering vs post filtering": "term-15",
  "pre filtering": "term-15",
  evals: "term-16",
  "golden dataset": "term-17",
  "taxa de abstencao": "term-17",
  "recall k": "term-18",
  "recall 5": "term-18",
  mrr: "term-18",
  "faithfulness fidelidade": "term-19",
  faithfulness: "term-19",
  "llm as a judge": "term-20",
  "ragas deepeval": "term-16",
  ragas: "term-16",
  deepeval: "term-16",
  observabilidade: "term-21",
  "trace span": "term-21",
  "traces spans": "term-21",
  opentelemetry: "term-21",
  langfuse: "term-21",
  ttft: "term-22",
  "p50 p95": "term-22",
  p95: "term-22",
  "finops de ia": "term-23",
  finops: "term-23",
  "adr architecture decision record": "term-24",
  adr: "term-24",
  "cache semantico": "term-25",
  "model routing roteamento": "term-26",
  "model routing": "term-26",
  "roteamento de modelos": "term-26",
  "dlp pii": "term-27",
  dlp: "term-27",
  pii: "term-27",
  lgpd: "term-27",
  "circuit breaker": "term-28",
  fallback: "term-28",
  "ci cd quality gates": "term-29",
  "quality gates": "term-29",
  langgraph: "term-30",
  "grafo de estados": "term-30",
  hitl: "term-31",
  "human in the loop": "term-31",
  "kill switch": "term-31",
  mcp: "term-32",
  "model context protocol": "term-32",
  "trajectory evals": "term-33",
  vllm: "term-34",
  pagedattention: "term-34",
  quantizacao: "term-35",
  fp8: "term-35",
  awq: "term-35",
  gguf: "term-35",
  destilacao: "term-36",
  qlora: "term-36",
  "fine tuning": "term-36",
  tco: "term-37",
  "break even": "term-37",
  "private endpoints": "term-38",
  iam: "term-38",
  terraform: "term-39",
  bicep: "term-39",
  iac: "term-39",
  kms: "term-39",
  "red teaming": "term-40",
  promptfoo: "term-40",
  garak: "term-40",
  guardrails: "term-41",
  "defesa em profundidade": "term-41",
  "iso iec 42001": "term-42",
  "iso 42001": "term-42",
  "nist ai rmf": "term-42",
  "shadow ai": "term-43",
  "build vs buy": "term-43",
  "business case": "term-44",
  payback: "term-44",
  roi: "term-44",
};

const GLOSSARY_BY_ID = new Map<string, GlossaryTerm>(
  GLOSSARY.map((term) => [term.id, term])
);

export function findGlossaryTerm(label: string): GlossaryTerm | null {
  const norm = normalizeText(label);
  if (!norm) return null;

  const aliasId = MANUAL_ALIAS_MAP[norm];
  if (aliasId) {
    return GLOSSARY_BY_ID.get(aliasId) ?? null;
  }

  for (const entry of GLOSSARY) {
    if (normalizeText(entry.term) === norm) {
      return entry;
    }
  }

  // Match against parts before/inside parentheses or split by & / e / +
  for (const entry of GLOSSARY) {
    const rawParts = entry.term.split(/[()&+]|\se\s|\svs\.?\s/i);
    for (const part of rawParts) {
      const normPart = normalizeText(part);
      if (normPart.length >= 3 && (normPart === norm || normPart.includes(norm) || norm.includes(normPart))) {
        return entry;
      }
    }
  }

  // Token overlap fallback
  const queryTokens = norm
    .split(" ")
    .filter((t) => t.length >= 3 && !STOPWORDS.has(t));
  if (queryTokens.length === 0) return null;

  let bestEntry: GlossaryTerm | null = null;
  let bestScore = 0;

  for (const entry of GLOSSARY) {
    const targetTokens = new Set(
      normalizeText(entry.term)
        .split(" ")
        .filter((t) => t.length >= 3 && !STOPWORDS.has(t))
    );
    let matches = 0;
    for (const qt of queryTokens) {
      if (targetTokens.has(qt)) matches++;
    }
    const score = matches / Math.max(queryTokens.length, 1);
    if (matches >= 1 && score >= 0.5 && score > bestScore) {
      bestScore = score;
      bestEntry = entry;
    }
  }

  return bestEntry;
}

interface InlineMatchPattern {
  needle: string;
  term: GlossaryTerm;
  regex: RegExp;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const INLINE_PATTERNS: InlineMatchPattern[] = (() => {
  const candidates: Array<{ needle: string; term: GlossaryTerm }> = [];
  const seen = new Set<string>();

  const register = (needle: string, term: GlossaryTerm) => {
    const cleaned = needle.trim();
    if (cleaned.length < 3) return;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    candidates.push({ needle: cleaned, term });
  };

  for (const term of GLOSSARY) {
    register(term.term, term);
  }

  const curatedNeedles: Array<[string, string]> = [
    ["RAG (Retrieval-Augmented Generation)", "term-01"],
    ["Lost in the Middle", "term-02"],
    ["Contextual Retrieval", "term-05"],
    ["parsing estruturado", "term-04"],
    ["chunking", "term-03"],
    ["busca vetorial", "term-06"],
    ["embeddings", "term-06"],
    ["busca lexical", "term-07"],
    ["BM25", "term-07"],
    ["busca híbrida", "term-08"],
    ["Reciprocal Rank Fusion", "term-08"],
    ["RRF", "term-08"],
    ["cross-encoder", "term-09"],
    ["reranking", "term-09"],
    ["IVFFlat", "term-10"],
    ["HNSW", "term-10"],
    ["prompt injection", "term-11"],
    ["Row-Level Security", "term-14"],
    ["RLS", "term-14"],
    ["token JWT", "term-12"],
    ["JWT", "term-12"],
    ["RBAC", "term-13"],
    ["pre-filtering", "term-15"],
    ["post-filtering", "term-15"],
    ["Golden Dataset", "term-17"],
    ["LLM-as-a-judge", "term-20"],
    ["Faithfulness", "term-19"],
    ["Recall@5", "term-18"],
    ["Recall@K", "term-18"],
    ["MRR", "term-18"],
    ["evals", "term-16"],
    ["OpenTelemetry", "term-21"],
    ["observabilidade", "term-21"],
    ["Langfuse", "term-21"],
    ["TTFT", "term-22"],
    ["p95", "term-22"],
    ["FinOps", "term-23"],
    ["ADR", "term-24"],
    ["cache semântico", "term-25"],
    ["roteamento de modelos", "term-26"],
    ["model routing", "term-26"],
    ["DLP", "term-27"],
    ["PII", "term-27"],
    ["LGPD", "term-27"],
    ["circuit breaker", "term-28"],
    ["fallback", "term-28"],
    ["quality gates", "term-29"],
    ["LangGraph", "term-30"],
    ["Human-in-the-Loop", "term-31"],
    ["HITL", "term-31"],
    ["kill switch", "term-31"],
    ["Model Context Protocol", "term-32"],
    ["MCP", "term-32"],
    ["trajectory evals", "term-33"],
    ["PagedAttention", "term-34"],
    ["vLLM", "term-34"],
    ["quantização", "term-35"],
    ["GGUF", "term-35"],
    ["AWQ", "term-35"],
    ["FP8", "term-35"],
    ["QLoRA", "term-36"],
    ["destilação", "term-36"],
    ["break-even", "term-37"],
    ["TCO", "term-37"],
    ["Private Endpoints", "term-38"],
    ["IAM", "term-38"],
    ["Terraform", "term-39"],
    ["Bicep", "term-39"],
    ["KMS", "term-39"],
    ["Red Teaming", "term-40"],
    ["Promptfoo", "term-40"],
    ["Garak", "term-40"],
    ["guardrails", "term-41"],
    ["defesa em profundidade", "term-41"],
    ["ISO/IEC 42001", "term-42"],
    ["ISO 42001", "term-42"],
    ["NIST AI RMF", "term-42"],
    ["Shadow AI", "term-43"],
    ["Build vs. Buy", "term-43"],
    ["Business Case", "term-44"],
    ["Payback", "term-44"],
    ["ROI", "term-44"],
    ["RAG", "term-01"],
  ];

  for (const [needle, id] of curatedNeedles) {
    const term = GLOSSARY_BY_ID.get(id);
    if (term) register(needle, term);
  }

  return candidates
    .sort((a, b) => b.needle.length - a.needle.length)
    .map((c) => ({
      ...c,
      regex: new RegExp(
        `(^|[^A-Za-zÀ-ÿ0-9])(${escapeRegExp(c.needle)})(?=$|[^A-Za-zÀ-ÿ0-9])`,
        "gi"
      ),
    }));
})();

export interface TextSegment {
  text: string;
  term: GlossaryTerm | null;
}

export function buildInlineGlossarySegments(text: string): TextSegment[] {
  if (!text) return [];
  const matches: Array<{ start: number; end: number; term: GlossaryTerm }> = [];
  const matchedTerms = new Set<string>();

  for (const pattern of INLINE_PATTERNS) {
    if (matchedTerms.has(pattern.term.id)) continue;
    pattern.regex.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = pattern.regex.exec(text)) !== null) {
      const start = m.index + m[1].length;
      const end = start + m[2].length;
      const overlaps = matches.some((ex) => start < ex.end && end > ex.start);
      if (!overlaps) {
        matches.push({ start, end, term: pattern.term });
        matchedTerms.add(pattern.term.id);
        break; // Highlight first occurrence per term per paragraph for clean readability
      }
    }
  }

  if (matches.length === 0) {
    return [{ text, term: null }];
  }

  matches.sort((a, b) => a.start - b.start);
  const segments: TextSegment[] = [];
  let cursor = 0;

  for (const match of matches) {
    if (match.start > cursor) {
      segments.push({ text: text.slice(cursor, match.start), term: null });
    }
    segments.push({ text: text.slice(match.start, match.end), term: match.term });
    cursor = match.end;
  }

  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor), term: null });
  }

  return segments;
}

export function parseSourceUrls(
  rawUrl: string
): Array<{ label: string; href: string | null }> {
  return rawUrl
    .split("|")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      if (/^https?:\/\//i.test(part)) {
        try {
          const parsed = new URL(part);
          return {
            label: parsed.hostname.replace(/^www\./, "") + (parsed.pathname === "/" ? "" : parsed.pathname),
            href: parsed.toString(),
          };
        } catch {
          return { label: part, href: null };
        }
      }
      return { label: part, href: null };
    });
}

function parseWeekRange(weekStr: string): [number, number] | null {
  const rangeMatch = weekStr.match(/(\d{1,2})\s*-\s*(\d{1,2})/);
  if (rangeMatch) {
    return [Number(rangeMatch[1]), Number(rangeMatch[2])];
  }
  const singleMatch = weekStr.match(/(\d{1,2})/);
  if (singleMatch) {
    const n = Number(singleMatch[1]);
    return [n, n];
  }
  return null;
}

export function sourceMatchesWeek(source: CourseSource, weekNumber: number): boolean {
  const range = parseWeekRange(source.week);
  if (!range) return false;
  return weekNumber >= range[0] && weekNumber <= range[1];
}

export function sourceMatchesPhase(source: CourseSource, phase: Phase): boolean {
  return source.phase.startsWith(`Fase ${phase.number}:`);
}

export function getSourcesByWeek(weekNumber: number): CourseSource[] {
  return SOURCES.filter((s) => sourceMatchesWeek(s, weekNumber));
}

export function getSourcesByPhase(phaseId: string): CourseSource[] {
  const phase = getPhaseById(phaseId);
  if (!phase) return [];
  return SOURCES.filter((s) => sourceMatchesPhase(s, phase));
}

export function extractYouTubeId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  try {
    const normalized = trimmed.startsWith("http") ? trimmed : `https://${trimmed}`;
    const url = new URL(normalized);
    const host = url.hostname.replace(/^www\./, "").toLowerCase();

    if (host === "youtu.be") {
      const candidate = url.pathname.split("/").filter(Boolean)[0] ?? "";
      return /^[a-zA-Z0-9_-]{11}$/.test(candidate) ? candidate : null;
    }

    if (
      host === "youtube.com" ||
      host === "m.youtube.com" ||
      host === "music.youtube.com" ||
      host === "youtube-nocookie.com"
    ) {
      const vParam = url.searchParams.get("v");
      if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) {
        return vParam;
      }

      const segments = url.pathname.split("/").filter(Boolean);
      if (
        (segments[0] === "embed" || segments[0] === "shorts" || segments[0] === "live") &&
        segments[1] &&
        /^[a-zA-Z0-9_-]{11}$/.test(segments[1])
      ) {
        return segments[1];
      }
    }
  } catch {
    return null;
  }

  return null;
}

export function toYouTubeEmbedUrl(videoId: string): string {
  return `https://www.youtube-nocookie.com/embed/${videoId}?rel=0`;
}

export function generateCertificateCode(studentName: string, dateIso: string): string {
  const seed = `${studentName.trim().toUpperCase()}|${dateIso}|HORIZONTE-IA-216H`;
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const suffix = (hash >>> 0).toString(36).toUpperCase().padStart(4, "0").slice(-4);
  return `HORIZONTE-IA-2026-${suffix}`;
}

export function formatWeekNumber(weekNumber: number): string {
  return String(weekNumber).padStart(2, "0");
}

export function formatHours(hours: number): string {
  return Number.isInteger(hours) ? `${hours}h` : `${hours.toFixed(1).replace(".", ",")}h`;
}

export function formatDatePtBr(dateIso: string): string {
  const date = new Date(dateIso);
  if (Number.isNaN(date.getTime())) return dateIso;
  return date.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

export type HandoutScope =
  | { type: "week"; weekNumber: number }
  | { type: "phase"; phaseId: string };

export function generateHandoutMarkdown(scope: HandoutScope, studentName?: string): string {
  const weeks =
    scope.type === "week"
      ? [scope.weekNumber]
      : getPhaseById(scope.phaseId)?.weeks ?? [];

  const title =
    scope.type === "week"
      ? `Apostila — Semana ${formatWeekNumber(scope.weekNumber)}`
      : `Apostila Completa — ${getPhaseById(scope.phaseId)?.name ?? "Fase"}`;

  const phaseForHeader =
    scope.type === "week" ? getPhaseByWeek(scope.weekNumber) : getPhaseById(scope.phaseId);

  const lines: string[] = [];
  lines.push(`# ${title}`);
  lines.push("");
  lines.push(`**Academia Horizonte IA — Trilha de Engenharia & Gestão de IA (6 Meses / 216h)**`);
  if (phaseForHeader) {
    lines.push(`**Fase:** ${phaseForHeader.name} (${phaseForHeader.period})`);
  }
  if (studentName?.trim()) {
    lines.push(`**Aluno(a):** ${studentName.trim()}`);
  }
  lines.push(`**Uso recomendado:** Importar diretamente no NotebookLM como fonte de estudo.`);
  lines.push("");
  lines.push("---");
  lines.push("");

  if (scope.type === "phase" && phaseForHeader) {
    lines.push("## Objetivo da Fase");
    lines.push(phaseForHeader.objective);
    lines.push("");
    lines.push("### Entregáveis da Fase");
    for (const deliv of phaseForHeader.deliverables) {
      lines.push(`- [ ] ${deliv}`);
    }
    lines.push("");
  }

  for (const w of weeks) {
    const story = getStoryByWeek(w);
    const weekLessons = getLessonsByWeek(w);
    const weekGlossary = getGlossaryByWeek(w);
    const weekSources = getSourcesByWeek(w);
    const weeklyQuiz = getWeeklyQuizByWeek(w);

    lines.push(`## Semana ${formatWeekNumber(w)}`);
    lines.push("");

    if (story) {
      lines.push(`### ${story.chapterLabel} — ${story.title} (Saga da Empresa Horizonte)`);
      lines.push(`**Personagens:** ${story.characters.join(", ")}`);
      lines.push("");
      for (const p of story.paragraphs) {
        lines.push(p);
        lines.push("");
      }
      lines.push(`> **Analogia para Nunca Esquecer:** ${story.analogy}`);
      lines.push("");
    }

    for (const lesson of weekLessons) {
      lines.push(`### ${lesson.lessonLabel} — ${lesson.title} (${formatHours(lesson.estimatedHours)})`);
      lines.push("");
      lines.push("#### Modo Simples (Primeiro Contato)");
      lines.push(lesson.simpleMode.explanation);
      lines.push("");
      lines.push(`> **Exemplo do Dia a Dia:** ${lesson.simpleMode.dailyExample}`);
      lines.push("");
      lines.push(`**Mini-Exercício (5 min):** ${lesson.simpleMode.miniExercise}`);
      lines.push("");
      lines.push("#### Modo Diretoria (Executivo / Entrevista)");
      for (const b of lesson.boardMode.bullets) {
        lines.push(`- ${b}`);
      }
      lines.push("");
      lines.push(`**Entregável Prático Esperado:** ${lesson.boardMode.expectedDeliverable}`);
      lines.push("");
      if (lesson.video.hasVerifiedVideo && lesson.video.url) {
        lines.push(`**Videoaula verificada (${lesson.video.language}):** [${lesson.video.title ?? "Assistir no YouTube"}](${lesson.video.url})`);
      } else {
        lines.push(`**Busca sugerida (PT-BR):** ${lesson.video.youtubeSearchQueryPt}`);
        lines.push(`**Busca sugerida (EN):** ${lesson.video.youtubeSearchQueryEn}`);
      }
      lines.push("");
    }

    if (weekGlossary.length > 0) {
      lines.push(`### Glossário Traduzido — Semana ${formatWeekNumber(w)}`);
      lines.push("");
      for (const term of weekGlossary) {
        lines.push(`- **${term.term}:** ${term.simpleMeaning}`);
        lines.push(`  - *Analogia:* ${term.analogy}`);
        lines.push(`  - *Fala de entrevista:* "${term.interviewPitch}"`);
      }
      lines.push("");
    }

    if (weekSources.length > 0) {
      lines.push(`### Fontes Oficiais — Semana ${formatWeekNumber(w)}`);
      lines.push("");
      for (const src of weekSources) {
        lines.push(`- **${src.id} — ${src.title}** (${src.type}) — ${src.url}`);
        lines.push(`  - *Dica NotebookLM:* ${src.notebookLmTip}`);
      }
      lines.push("");
    }

    lines.push(`### Checklist do Laboratório — Semana ${formatWeekNumber(w)}`);
    if (story) {
      lines.push(`- [ ] Ler ${story.chapterLabel}: ${story.title}`);
    }
    for (const lesson of weekLessons) {
      lines.push(`- [ ] Concluir ${lesson.lessonLabel}: ${lesson.title}`);
      lines.push(`- [ ] Entregável: ${lesson.boardMode.expectedDeliverable}`);
    }
    if (weeklyQuiz) {
      lines.push(`- [ ] Aprovar na ${weeklyQuiz.title} (nota >= ${weeklyQuiz.passingScore}%)`);
    }
    lines.push("");
    lines.push("---");
    lines.push("");
  }

  return lines.join("\n");
}
