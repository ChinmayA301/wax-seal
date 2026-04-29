// ============================================================
// WAX SEAL FRAMEWORK — XSTATE v5 STATE MACHINE
// Core seal lifecycle machine definition
// ============================================================

import { setup, assign } from "xstate";
import type { SealHistoryEntry } from "@wax-seal/types";
import { createHistoryEntry, generateSealId } from "./actions.js";

/** Machine context */
export interface SealMachineContext {
  /** Current actor identity */
  actor: string;
  /** Audit trail of all state transitions */
  history: SealHistoryEntry[];
  /** Reason for break/invalidation */
  reason?: string;
  /** Counter-signer identity */
  counterSigner?: string;
  /** Previous seal ID in the version chain */
  prevSealId?: string;
  /** Full ordered list of seal IDs */
  versionChain: string[];
  /** Current seal ID */
  sealId: string;
}

/** Machine events */
export type SealMachineEvent =
  | { type: "SEAL_INTERNAL" }
  | { type: "SEAL_EXTERNAL" }
  | { type: "COUNTERSIGN"; signer: string }
  | { type: "BREAK"; reason: string }
  | { type: "INVALIDATE"; reason: string }
  | { type: "RESEAL" };

/**
 * Create the Wax Seal state machine using XState v5's `setup().createMachine()`.
 *
 * The machine models the full seal lifecycle:
 *   DRAFT → SEALED_INT → SEALED_EXT → COUNTERSIGNED
 *                    ↓          ↓            ↓
 *                  BROKEN ←───────────────────
 *                    ↓
 *                 RESEALED → (re-enters flow)
 *                    ↓
 *               INVALIDATED (terminal)
 */
export const sealMachine = setup({
  types: {
    context: {} as SealMachineContext,
    events: {} as SealMachineEvent,
  },
  guards: {
    hasValidActor: ({ context }) => context.actor.trim().length > 0,
    hasReason: ({ context }) => context.reason !== undefined && context.reason.trim().length > 0,
    hasBreakReason: ({ event }) => {
      if (event.type === "BREAK" || event.type === "INVALIDATE") {
        return event.reason.trim().length > 0;
      }
      return false;
    },
    hasDistinctCounterSigner: ({ context, event }) => {
      if (event.type === "COUNTERSIGN") {
        return event.signer.trim().length > 0 && event.signer !== context.actor;
      }
      return false;
    },
    isWithinBreakLimit: ({ context }) => {
      const breakCount = context.history.filter((e) => e.state === "BROKEN").length;
      return breakCount < 5;
    },
  },
  actions: {
    recordTransition: assign(({ context, event }) => {
      let targetState: string;
      let reason: string | undefined;

      switch (event.type) {
        case "SEAL_INTERNAL":
          targetState = "SEALED_INT";
          break;
        case "SEAL_EXTERNAL":
          targetState = "SEALED_EXT";
          break;
        case "COUNTERSIGN":
          targetState = "COUNTERSIGNED";
          break;
        case "BREAK":
          targetState = "BROKEN";
          reason = event.reason;
          break;
        case "INVALIDATE":
          targetState = "INVALIDATED";
          reason = event.reason;
          break;
        case "RESEAL":
          targetState = "RESEALED";
          break;
        default:
          targetState = "DRAFT";
      }

      const entry = createHistoryEntry(
        targetState as SealHistoryEntry["state"],
        context.actor,
        reason
      );

      return {
        history: [...context.history, entry],
        reason,
      };
    }),
    setCounterSigner: assign(({ event }) => {
      if (event.type === "COUNTERSIGN") {
        return { counterSigner: event.signer };
      }
      return {};
    }),
    generateNewSealId: assign(({ context }) => {
      const newId = generateSealId();
      return {
        sealId: newId,
        prevSealId: context.sealId,
        versionChain: [...context.versionChain, newId],
      };
    }),
  },
}).createMachine({
  id: "waxSeal",
  initial: "DRAFT",
  context: {
    actor: "",
    history: [],
    reason: undefined,
    counterSigner: undefined,
    prevSealId: undefined,
    versionChain: [],
    sealId: "",
  },
  states: {
    DRAFT: {
      on: {
        SEAL_INTERNAL: {
          target: "SEALED_INT",
          guard: "hasValidActor",
          actions: ["recordTransition"],
        },
      },
    },
    SEALED_INT: {
      on: {
        SEAL_EXTERNAL: {
          target: "SEALED_EXT",
          guard: "hasValidActor",
          actions: ["recordTransition"],
        },
        COUNTERSIGN: {
          target: "COUNTERSIGNED",
          guard: "hasDistinctCounterSigner",
          actions: ["recordTransition", "setCounterSigner"],
        },
        BREAK: {
          target: "BROKEN",
          guard: "hasBreakReason",
          actions: ["recordTransition"],
        },
        INVALIDATE: {
          target: "INVALIDATED",
          guard: "hasBreakReason",
          actions: ["recordTransition"],
        },
      },
    },
    SEALED_EXT: {
      on: {
        COUNTERSIGN: {
          target: "COUNTERSIGNED",
          guard: "hasDistinctCounterSigner",
          actions: ["recordTransition", "setCounterSigner"],
        },
        BREAK: {
          target: "BROKEN",
          guard: "hasBreakReason",
          actions: ["recordTransition"],
        },
        INVALIDATE: {
          target: "INVALIDATED",
          guard: "hasBreakReason",
          actions: ["recordTransition"],
        },
      },
    },
    COUNTERSIGNED: {
      on: {
        BREAK: {
          target: "BROKEN",
          guard: "hasBreakReason",
          actions: ["recordTransition"],
        },
        INVALIDATE: {
          target: "INVALIDATED",
          guard: "hasBreakReason",
          actions: ["recordTransition"],
        },
      },
    },
    BROKEN: {
      on: {
        RESEAL: {
          target: "RESEALED",
          guard: "isWithinBreakLimit",
          actions: ["recordTransition", "generateNewSealId"],
        },
        INVALIDATE: {
          target: "INVALIDATED",
          guard: "hasBreakReason",
          actions: ["recordTransition"],
        },
      },
    },
    INVALIDATED: {
      // Terminal state — no transitions out
      type: "final",
    },
    RESEALED: {
      on: {
        SEAL_INTERNAL: {
          target: "SEALED_INT",
          guard: "hasValidActor",
          actions: ["recordTransition"],
        },
        SEAL_EXTERNAL: {
          target: "SEALED_EXT",
          guard: "hasValidActor",
          actions: ["recordTransition"],
        },
        BREAK: {
          target: "BROKEN",
          guard: "hasBreakReason",
          actions: ["recordTransition"],
        },
        INVALIDATE: {
          target: "INVALIDATED",
          guard: "hasBreakReason",
          actions: ["recordTransition"],
        },
      },
    },
  },
});

/** Type of the machine itself (for createActor) */
export type SealMachineType = typeof sealMachine;
