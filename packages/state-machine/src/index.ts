// @wax-seal/state-machine barrel export

export { sealMachine } from "./machine.js";
export type { SealMachineContext, SealMachineEvent, SealMachineType } from "./machine.js";

export {
  hasValidActor, hasReason, hasDistinctCounterSigner,
  hasValidChain, isWithinBreakLimit,
} from "./guards.js";

export {
  createHistoryEntry, appendHistory, extendVersionChain, generateSealId,
} from "./actions.js";

export {
  canTransition, getValidEvents, getValidTransitions,
  isTerminalState, getStateInfo, resolveEventTarget,
  EVENT_TO_STATE, STATE_TO_EVENT,
} from "./utils.js";

export { SEAL_STATES, SEAL_TRANSITIONS, ALL_SEAL_STATES } from "@wax-seal/types";
export type { SealState, SealEvent, SealEventType, SealHistoryEntry } from "@wax-seal/types";
