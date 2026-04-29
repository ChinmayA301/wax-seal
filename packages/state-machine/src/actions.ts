// ============================================================
// WAX SEAL FRAMEWORK — STATE MACHINE ACTIONS
// Side effects triggered on state transitions
// ============================================================

import type { SealState, SealHistoryEntry } from "@wax-seal/types";
import type { SealMachineContext } from "./guards.js";

/**
 * Create a history entry for the current transition.
 */
export function createHistoryEntry(
  state: SealState,
  actor: string,
  reason?: string
): SealHistoryEntry {
  return {
    state,
    time: new Date().toISOString(),
    actor,
    reason,
  };
}

/**
 * Push a new entry to the audit trail.
 * Returns a new context with the updated history.
 */
export function appendHistory(
  context: SealMachineContext,
  state: SealState,
  reason?: string
): SealMachineContext {
  const entry = createHistoryEntry(state, context.actor, reason);
  return {
    ...context,
    history: [...context.history, entry],
  };
}

/**
 * Update the version chain with a new seal ID.
 * Used when resealing to maintain provenance.
 */
export function extendVersionChain(
  context: SealMachineContext,
  newSealId: string
): SealMachineContext {
  return {
    ...context,
    versionChain: [...context.versionChain, newSealId],
    prevSealId: context.versionChain[context.versionChain.length - 1],
  };
}

/**
 * Generate a simple UUID v4 for seal IDs.
 * Uses crypto.randomUUID when available, falls back to a manual implementation.
 */
export function generateSealId(): string {
  if (typeof globalThis.crypto?.randomUUID === "function") {
    return globalThis.crypto.randomUUID();
  }
  // Fallback for environments without crypto.randomUUID
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}
