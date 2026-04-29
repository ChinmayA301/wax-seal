// ============================================================
// WAX SEAL REACT — DESIGN TOKENS
// Colors, fonts, sizes extracted from the spec
// ============================================================

/** State colors from the spec's STATES constant */
export const stateColors = {
  DRAFT: "#6B7280",
  SEALED_INT: "#2563EB",
  SEALED_EXT: "#059669",
  COUNTERSIGNED: "#7C3AED",
  BROKEN: "#DC2626",
  INVALIDATED: "#991B1B",
  RESEALED: "#D97706",
} as const;

/** Font families used in the design system */
export const fonts = {
  sans: "'IBM Plex Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  mono: "'IBM Plex Mono', 'SF Mono', 'Fira Code', monospace",
  serif: "'Instrument Serif', Georgia, serif",
} as const;

/** Badge size dimensions */
export const badgeSizes = {
  sm: { dim: 32, fontSize: 14 },
  md: { dim: 56, fontSize: 24 },
  lg: { dim: 80, fontSize: 36 },
} as const;

/** AI involvement display labels */
export const aiLabels: Record<string, string | null> = {
  none: null,
  drafted: "AI Drafted",
  reviewed: "AI Reviewed",
  translated: "AI Translated",
  summarized: "AI Summary",
} as const;

export type BadgeSize = keyof typeof badgeSizes;
