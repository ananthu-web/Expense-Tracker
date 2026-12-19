// Same tokens as the mobile app (mobile/src/components/dashboard/look.ts).
export const look = {
  title: '#ffffff',
  text: '#ffffff',
  muted: 'rgba(255,255,255,0.65)',
  accent: '#a5b4fc',
  card: 'rgba(255,255,255,0.08)',
  solid: '#18204a',
  cardBorder: 'rgba(255,255,255,0.14)',
  track: 'rgba(255,255,255,0.12)',
} as const;

/** CSS version of the mobile LinearGradient(start 0,0 -> end 1,1). */
export const diag = (colors: readonly string[], stops?: readonly number[]) =>
  `linear-gradient(to bottom right, ${colors
    .map((c, i) => (stops ? `${c} ${stops[i] * 100}%` : c))
    .join(', ')})`;

export const horiz = (colors: readonly string[]) =>
  `linear-gradient(to right, ${colors.join(', ')})`;

export const HOME_BG_COLORS = ['#282851', '#262e56', '#1e2d50', '#142343'] as const;
export const HOME_BG = diag(HOME_BG_COLORS);

export const AUTH_BG_COLORS = ['#3b3b72', '#38437a', '#2c4373', '#1f3560'] as const;
export const AUTH_BG = `linear-gradient(to bottom, ${AUTH_BG_COLORS.map(
  (c, i) => `${c} ${[0, 35, 70, 100][i]}%`,
).join(', ')})`;
export const AUTH_BRAND_COLORS = ['#a24cf7', '#1ea5e8'] as const;
export const BRAND_H = horiz(AUTH_BRAND_COLORS);
export const BRAND_D = diag(AUTH_BRAND_COLORS);

export const PIE_COLORS = ['#6366f1', '#10b981', '#f43f5e', '#f59e0b', '#8b5cf6', '#0ea5e9'];

export const BAR_BG = '#0e1433';
