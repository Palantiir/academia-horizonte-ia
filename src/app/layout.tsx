import type { Metadata } from "next";
import { Inter, Newsreader, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { ProgressProvider } from "@/context/ProgressContext";
import { GlossaryDrawerProvider } from "@/context/GlossaryDrawerContext";
import { AppShell } from "@/components/AppShell";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Academia Horizonte IA — Trilha de Engenharia & Gestão de IA (216h)",
  description:
    "Plataforma EAD completa com 4 fases, 24 capítulos da Saga da Empresa Horizonte, 72 aulas em Modo Simples e Diretoria, 44 termos traduzidos, 29 provas, apostilas NotebookLM e certificado simbólico.",
};

const themeInitScript = `
(function() {
  try {
    var raw = localStorage.getItem('academia-horizonte-ia-progress-v1');
    if (raw) {
      var parsed = JSON.parse(raw);
      if (parsed && parsed.theme === 'dark') {
        document.documentElement.classList.add('dark');
      }
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      document.documentElement.classList.add('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      suppressHydrationWarning
      className={`${inter.variable} ${plusJakarta.variable} ${newsreader.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="antialiased">
        <ProgressProvider>
          <GlossaryDrawerProvider>
            <AppShell>{children}</AppShell>
          </GlossaryDrawerProvider>
        </ProgressProvider>
      </body>
    </html>
  );
}
