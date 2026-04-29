// ============================================================
// WAX SEAL FRAMEWORK — STATE & TRANSITION TYPES
// Type-safe definitions of the seal state machine
// ============================================================

import { SealStateEnum } from "./enums.js";

/** Union type of all valid seal state string values */
export type SealState = `${SealStateEnum}`;

/** Metadata for a single seal state */
export interface SealStateInfo {
  /** Human-readable label */
  label: string;
  /** Display color (hex) */
  color: string;
  /** Display icon character */
  icon: string;
}

/** Static state metadata map — mirrors the spec's STATES constant */
export const SEAL_STATES: Record<SealState, SealStateInfo> = {
  DRAFT: { label: "Unsealed Draft", color: "#6B7280", icon: "○" },
  SEALED_INT: { label: "Sealed Internal", color: "#2563EB", icon: "◉" },
  SEALED_EXT: { label: "Sealed External", color: "#059669", icon: "◈" },
  COUNTERSIGNED: { label: "Counter-signed", color: "#7C3AED", icon: "◎" },
  BROKEN: { label: "Seal Broken", color: "#DC2626", icon: "⊘" },
  INVALIDATED: { label: "Invalidated", color: "#991B1B", icon: "✕" },
  RESEALED: { label: "Resealed", color: "#D97706", icon: "◉" },
} as const;

/** Type-safe transition adjacency map */
export const SEAL_TRANSITIONS: Record<SealState, readonly SealState[]> = {
  DRAFT: ["SEALED_INT"],
  SEALED_INT: ["SEALED_EXT", "COUNTERSIGNED", "BROKEN", "INVALIDATED"],
  SEALED_EXT: ["COUNTERSIGNED", "BROKEN", "INVALIDATED"],
  COUNTERSIGNED: ["BROKEN", "INVALIDATED"],
  BROKEN: ["RESEALED", "INVALIDATED"],
  INVALIDATED: [],
  RESEALED: ["SEALED_INT", "SEALED_EXT", "BROKEN", "INVALIDATED"],
} as const;

/** All valid seal states as an array */
export const ALL_SEAL_STATES: readonly SealState[] = Object.keys(SEAL_STATES) as SealState[];

/** Events that drive state transitions */
export type SealEvent =
  | { type: "SEAL_INTERNAL" }
  | { type: "SEAL_EXTERNAL" }
  | { type: "COUNTERSIGN"; signer: string }
  | { type: "BREAK"; reason: string }
  | { type: "INVALIDATE"; reason: string }
  | { type: "RESEAL" };

/** Extract just the event type strings */
export type SealEventType = SealEvent["type"];

/** A single entry in a document's seal history / audit trail */
export interface SealHistoryEntry {
  /** State the seal transitioned to */
  state: SealState;
  /** ISO 8601 timestamp */
  time: string;
  /** Identity of the actor who triggered the transition */
  actor: string;
  /** Optional reason or note */
  reason?: string;
}
