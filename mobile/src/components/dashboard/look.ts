// Same look as Welcome / Login: always dark, frosted cards, white text.
export const look = {
  title: "#ffffff",
  text: "#ffffff",
  muted: "rgba(255,255,255,0.65)",
  accent: "#a5b4fc",
  card: "rgba(255,255,255,0.08)",
  solid: "#18204a",
  cardBorder: "rgba(255,255,255,0.14)",
  track: "rgba(255,255,255,0.12)",
} as const;

// Home background: the Login gradient, a little darker.
export const HOME_BG = ["#282851", "#262e56", "#1e2d50", "#142343"] as const;
