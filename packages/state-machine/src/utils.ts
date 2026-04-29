// ============================================================
// WAX SEAL FRAMEWORK — UTILITY FUNCTIONS
// Convenience helpers for working with the state machine
// ============================================================

import type { SealState, SealEventType } from "@wax-seal/types";
import { SEAL_TRANSITIONS, SEAL_STATES } from "@wax-seal/types";

/** Map from event types to their target states */
const EVENT_TO_STATE: Record<SealEventType, SealState> = {
  SEAL_INTERNAL: "SEALED_INT",
  SEAL_EXTERNAL: "SEALED_EXT",
  COUNTERSIGN: "COUNTERSIGNED",
  BREAK: "BROKEN",
  INVALIDATE: "INVALIDATED",
  RESEAL: "RESEALED",
};

/** Map from target states to the event that reaches them */
const STATE_TO_EVENT: Partial<Record<SealState, SealEventType>> = {
  SEALED_INT: "SEAL_INTERNAL",
  SEALED_EXT: "SEAL_EXTERNAL",
  COUNTERSIGNED: "COUNTERSIGN",
  BROKEN: "BREAK",
  INVALIDATED: "INVALIDATE",
  RESEALED: "RESEAL",
};

/**
 * Check if a specific event can be fired from the given state.
 */
export function canTransition(from: SealState, event: SealEventType): boolean {
  const targetState = EVENT_TO_STATE[event];
  if (!targetState) return false;
  return SEAL_TRANSITIONS[from].includes(targetState);
}

/**
 * Get all valid event types that can be fired from the given state.
 */
export function getValidEvents(state: SealState): SealEventType[] {
  const targets = SEAL_TRANSITIONS[state];
  return targets
    .map((target) => STATE_TO_EVENT[target])
    .filter((event): event is SealEventType => event !== undefined);
}

/**
 * Get all valid target states reachable from the given state.
 */
export function getValidTransitions(state: SealState): readonly SealState[] {
  return SEAL_TRANSITIONS[state];
}

/**
 * Check if a state is terminal (no outbound transitions).
 */
export function isTerminalState(state: SealState): boolean {
  return SEAL_TRANSITIONS[state].length === 0;
}

/**
 * Get the display metadata for a state.
 */
export function getStateInfo(state: SealState) {
  return SEAL_STATES[state];
}

/**
 * Resolve the target state for a given event type.
 */
export function resolveEventTarget(event: SealEventType): SealState | undefined {
  return EVENT_TO_STATE[event];
}

export { EVENT_TO_STATE, STATE_TO_EVENT };
