// ============================================================
// WAX SEAL REACT — SealBadge Component
// Circular seal state indicator with optional pulse animation
// ============================================================

import type { SealState } from "@wax-seal/types";
import { SEAL_STATES } from "@wax-seal/types";
import { badgeSizes, type BadgeSize } from "../theme.js";

export interface SealBadgeProps {
  /** Current seal state */
  state: SealState;
  /** Badge size variant */
  size?: BadgeSize;
  /** Enable pulse animation (typically for BROKEN state) */
  pulse?: boolean;
  /** Additional CSS class name */
  className?: string;
}

export function SealBadge({ state, size = "md", pulse = false, className }: SealBadgeProps) {
  const s = SEAL_STATES[state];
  const sizeConfig = badgeSizes[size];

  const classes = [
    "sealBadge",
    pulse ? "sealBadge--pulse" : "",
    className || "",
  ].filter(Boolean).join(" ");

  return (
    <div
      className={classes}
      style={{
        width: sizeConfig.dim,
        height: sizeConfig.dim,
        background: `radial-gradient(circle at 35% 35%, ${s.color}44, ${s.color}22)`,
        border: `2px solid ${s.color}`,
        fontSize: sizeConfig.fontSize,
        color: s.color,
        boxShadow: state === "BROKEN"
          ? `0 0 12px ${s.color}66`
          : `0 2px 8px ${s.color}33`,
      }}
      role="img"
      aria-label={`Seal state: ${s.label}`}
    >
      {s.icon}
    </div>
  );
}
