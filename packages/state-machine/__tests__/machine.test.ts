// ============================================================
// WAX SEAL — STATE MACHINE TESTS
// ============================================================

import { describe, it, expect } from "vitest";
import { createActor } from "xstate";
import { sealMachine } from "../src/machine.js";
import {
  canTransition, getValidEvents, getValidTransitions, isTerminalState,
} from "../src/utils.js";
import { hasValidActor, hasDistinctCounterSigner } from "../src/guards.js";
import { ALL_SEAL_STATES, SEAL_TRANSITIONS } from "@wax-seal/types";
import type { SealState } from "@wax-seal/types";

describe("State Machine — Static Utilities", () => {
  it("should report INVALIDATED as the only terminal state", () => {
    const terminals = ALL_SEAL_STATES.filter(isTerminalState);
    expect(terminals).toEqual(["INVALIDATED"]);
  });

  it("should report DRAFT can only transition to SEALED_INT", () => {
    const targets = getValidTransitions("DRAFT");
    expect(targets).toEqual(["SEALED_INT"]);
  });

  it("canTransition returns true for valid transitions", () => {
    expect(canTransition("DRAFT", "SEAL_INTERNAL")).toBe(true);
    expect(canTransition("SEALED_INT", "SEAL_EXTERNAL")).toBe(true);
    expect(canTransition("SEALED_INT", "BREAK")).toBe(true);
    expect(canTransition("BROKEN", "RESEAL")).toBe(true);
  });

  it("canTransition returns false for invalid transitions", () => {
    expect(canTransition("DRAFT", "BREAK")).toBe(false);
    expect(canTransition("DRAFT", "SEAL_EXTERNAL")).toBe(false);
    expect(canTransition("INVALIDATED", "RESEAL")).toBe(false);
  });

  it("getValidEvents returns correct events for each state", () => {
    expect(getValidEvents("DRAFT")).toEqual(["SEAL_INTERNAL"]);
    expect(getValidEvents("INVALIDATED")).toEqual([]);
    expect(getValidEvents("BROKEN").sort()).toEqual(["INVALIDATE", "RESEAL"].sort());
  });

  it("all states in SEAL_TRANSITIONS match ALL_SEAL_STATES", () => {
    const transitionKeys = Object.keys(SEAL_TRANSITIONS).sort();
    const allStates = [...ALL_SEAL_STATES].sort();
    expect(transitionKeys).toEqual(allStates);
  });
});

describe("State Machine — Guards", () => {
  it("hasValidActor returns false for empty actor", () => {
    expect(hasValidActor({ actor: "", history: [], versionChain: [] })).toBe(false);
    expect(hasValidActor({ actor: "  ", history: [], versionChain: [] })).toBe(false);
  });

  it("hasValidActor returns true for non-empty actor", () => {
    expect(hasValidActor({ actor: "J. Chen", history: [], versionChain: [] })).toBe(true);
  });

  it("hasDistinctCounterSigner rejects self-countersigning", () => {
    expect(hasDistinctCounterSigner({
      actor: "J. Chen", counterSigner: "J. Chen", history: [], versionChain: [],
    })).toBe(false);
  });

  it("hasDistinctCounterSigner accepts distinct countersigner", () => {
    expect(hasDistinctCounterSigner({
      actor: "J. Chen", counterSigner: "M. Patel", history: [], versionChain: [],
    })).toBe(true);
  });
});

describe("State Machine — XState Actor", () => {
  it("starts in DRAFT state", () => {
    const actor = createActor(sealMachine, {
      input: undefined,
      snapshot: undefined,
    });
    actor.start();
    expect(actor.getSnapshot().value).toBe("DRAFT");
    actor.stop();
  });

  it("transitions DRAFT → SEALED_INT with valid actor", () => {
    const machine = sealMachine.provide({});
    const actor = createActor(machine, {
      snapshot: machine.resolveState({ value: "DRAFT", context: {
        actor: "J. Chen", history: [], versionChain: [], sealId: "test-id",
        reason: undefined, counterSigner: undefined, prevSealId: undefined,
      }}),
    });
    actor.start();
    actor.send({ type: "SEAL_INTERNAL" });
    expect(actor.getSnapshot().value).toBe("SEALED_INT");
    actor.stop();
  });

  it("blocks DRAFT → SEALED_INT without actor", () => {
    const actor = createActor(sealMachine);
    actor.start();
    // Default context has empty actor, guard should block
    actor.send({ type: "SEAL_INTERNAL" });
    expect(actor.getSnapshot().value).toBe("DRAFT");
    actor.stop();
  });

  it("transitions through full happy path", () => {
    const machine = sealMachine.provide({});
    const actor = createActor(machine, {
      snapshot: machine.resolveState({ value: "DRAFT", context: {
        actor: "J. Chen", history: [], versionChain: [], sealId: "test-id",
        reason: undefined, counterSigner: undefined, prevSealId: undefined,
      }}),
    });
    actor.start();

    actor.send({ type: "SEAL_INTERNAL" });
    expect(actor.getSnapshot().value).toBe("SEALED_INT");

    actor.send({ type: "SEAL_EXTERNAL" });
    expect(actor.getSnapshot().value).toBe("SEALED_EXT");

    actor.send({ type: "COUNTERSIGN", signer: "M. Patel" });
    expect(actor.getSnapshot().value).toBe("COUNTERSIGNED");

    actor.send({ type: "BREAK", reason: "Content modified" });
    expect(actor.getSnapshot().value).toBe("BROKEN");

    actor.send({ type: "RESEAL" });
    expect(actor.getSnapshot().value).toBe("RESEALED");

    actor.stop();
  });

  it("INVALIDATED is a final state — no transitions out", () => {
    const machine = sealMachine.provide({});
    const actor = createActor(machine, {
      snapshot: machine.resolveState({ value: "SEALED_INT", context: {
        actor: "J. Chen", history: [], versionChain: [], sealId: "test-id",
        reason: undefined, counterSigner: undefined, prevSealId: undefined,
      }}),
    });
    actor.start();
    actor.send({ type: "INVALIDATE", reason: "Compromised" });
    expect(actor.getSnapshot().value).toBe("INVALIDATED");
    expect(actor.getSnapshot().status).toBe("done");
    actor.stop();
  });
});
