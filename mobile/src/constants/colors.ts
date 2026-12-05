// Same palette as the web app (Tailwind slate / gray / indigo / purple).
export const palette = {
  indigo400: "#818cf8",
  indigo500: "#6366f1",
  indigo600: "#4f46e5",
  indigo700: "#4338ca",
  purple600: "#9333ea",
  slate900: "#0f172a",
  slate800: "#1e293b",
  slate700: "#334155",
  slate500: "#64748b",
  slate400: "#94a3b8",
  slate200: "#e2e8f0",
  gray400: "#9ca3af",
  white: "#ffffff",
} as const;

export interface ThemeColors {
  background: string;
  title: string;
  text: string;
  muted: string;
  accent: string;
  dotInactive: string;
  primaryButtonBg: string;
  primaryButtonText: string;
  glowA: string;
  glowB: string;
}

export const lightColors: ThemeColors = {
  background: palette.white,
  title: palette.slate900,
  text: palette.slate800,
  muted: palette.slate500,
  accent: palette.indigo600,
  dotInactive: palette.slate200,
  primaryButtonBg: palette.slate900,
  primaryButtonText: palette.white,
  glowA: "rgba(99,102,241,0.10)",
  glowB: "rgba(168,85,247,0.10)",
};

export const darkColors: ThemeColors = {
  background: "#0B1220",
  title: palette.white,
  text: palette.white,
  muted: palette.gray400,
  accent: palette.indigo400,
  dotInactive: palette.slate700,
  primaryButtonBg: palette.white,
  primaryButtonText: palette.slate900,
  glowA: "rgba(129,140,248,0.05)",
  glowB: "rgba(192,132,252,0.05)",
};
