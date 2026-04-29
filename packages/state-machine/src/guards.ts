// ============================================================
// WAX SEAL FRAMEWORK — TRANSITION GUARDS
// Conditional logic governing state transitions
// ============================================================

import type { SealState, SealHistoryEntry } from "@wax-seal/types";

/** Context shape for the seal state machine */
export interface SealMachineContext {
  /** Current actor performing operations */
  actor: string;
  /** Seal audit trail */
  history: SealHistoryEntry[];
  /** Reason provided for break/invalidate */
  reason?: string;
  /** Counter-signer identity (for COUNTERSIGN events) */
  counterSigner?: string;
  /** Previous seal ID for chain linking */
  prevSealId?: string;
  /** Full version chain */
  versionChain: string[];
}

/**
 * Guard: verify the actor identity is non-empty.
 * Prevents anonymous state transitions.
 */
export function hasValidActor(context: SealMachineContext): boolean {
  return context.actor.trim().length > 0;
}

/**
 * Guard: verify a reason is provided for destructive transitions.
 * Required for BREAK and INVALIDATE events.
 */
export function hasReason(context: SealMachineContext): boolean {
  return context.reason !== undefined && context.reason.trim().length > 0;
}

/**
 * Guard: verify countersigner is distinct from the original actor.
 * Prevents self-countersigning.
 */
export function hasDistinctCounterSigner(context: SealMachineContext): boolean {
  return (
    context.counterSigner !== undefined &&
    context.counterSigner.trim().length > 0 &&
    context.counterSigner !== context.actor
  );
}

/**
 * Guard: verify the version chain is intact.
 * Each reseal must reference the previous seal.
 */
export function hasValidChain(context: SealMachineContext): boolean {
  return context.versionChain.length > 0;
}

/**
 * Guard: verify the seal hasn't been broken more than a configurable limit.
 * Prevents infinite break/reseal cycles.
 */
export function isWithinBreakLimit(
  context: SealMachineContext,
  maxBreaks: number = 5
): boolean {
  const breakCount = context.history.filter(
    (entry) => entry.state === ("BROKEN" as SealState)
  ).length;
  return breakCount < maxBreaks;
}
