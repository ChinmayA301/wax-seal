// ============================================================
// WAX SEAL REACT — useSealMachine Hook
// React hook wrapping the XState seal state machine actor
// ============================================================

import { useState, useCallback, useMemo } from "react";
import type { SealState, SealEventType, SealHistoryEntry } from "@wax-seal/types";
import { SEAL_TRANSITIONS } from "@wax-seal/types";
import { getValidEvents, canTransition as checkTransition } from "@wax-seal/state-machine";

export interface UseSealMachineOptions {
  /** Initial state (defaults to DRAFT) */
  initialState?: SealState;
  /** Actor identity */
  actor?: string;
}

export interface UseSealMachineReturn {
  /** Current state */
  state: SealState;
  /** Audit trail */
  history: SealHistoryEntry[];
  /** Available events from current state */
  availableEvents: SealEventType[];
  /** Available target states */
  availableStates: readonly SealState[];
  /** Check if a specific transition is valid */
  canTransition: (event: SealEventType) => boolean;
  /** Transition to a new state via event */
  send: (event: SealEventType, meta?: { reason?: string; signer?: string }) => void;
  /** Reset to initial state */
  reset: () => void;
}

/**
 * React hook for managing seal state machine state.
 *
 * Provides a lightweight, dependency-free state machine interface.
 * For full XState integration, use `@xstate/react`'s `useActor` with `sealMachine`.
 */
export function useSealMachine(options: UseSealMachineOptions = {}): UseSealMachineReturn {
  const { initialState = "DRAFT", actor = "user" } = options;
  const [state, setState] = useState<SealState>(initialState);
  const [history, setHistory] = useState<SealHistoryEntry[]>([]);

  const eventToState: Record<SealEventType, SealState> = useMemo(() => ({
    SEAL_INTERNAL: "SEALED_INT",
    SEAL_EXTERNAL: "SEALED_EXT",
    COUNTERSIGN: "COUNTERSIGNED",
    BREAK: "BROKEN",
    INVALIDATE: "INVALIDATED",
    RESEAL: "RESEALED",
  }), []);

  const availableEvents = useMemo(() => getValidEvents(state), [state]);
  const availableStates = useMemo(() => SEAL_TRANSITIONS[state], [state]);

  const canTransition = useCallback(
    (event: SealEventType) => checkTransition(state, event),
    [state]
  );

  const send = useCallback(
    (event: SealEventType, meta?: { reason?: string; signer?: string }) => {
      if (!checkTransition(state, event)) {
        console.warn(`Invalid transition: ${event} from ${state}`);
        return;
      }

      const targetState = eventToState[event];
      const entry: SealHistoryEntry = {
        state: targetState,
        time: new Date().toISOString(),
        actor,
        reason: meta?.reason,
      };

      setState(targetState);
      setHistory((prev) => [...prev, entry]);
    },
    [state, actor, eventToState]
  );

  const reset = useCallback(() => {
    setState(initialState);
    setHistory([]);
  }, [initialState]);

  return {
    state,
    history,
    availableEvents,
    availableStates,
    canTransition,
    send,
    reset,
  };
}
