// ============================================================
// WAX SEAL FRAMEWORK — @wax-seal/types
// Barrel export — all types from a single entry point
// ============================================================

// Enums
export {
  IssuerType,
  SignatureAlgorithm,
  PrivilegeLevel,
  AiInvolvement,
  TrustTier,
  SealStateEnum,
} from "./enums.js";

// Seal envelope interfaces
export type {
  SealIdentity,
  SealProvenance,
  SealIntegrity,
  SealAuthority,
  SealVisibility,
  SealMeta,
  SealEnvelope,
  SealDocument,
} from "./seal-envelope.js";

// State machine types and constants
export type {
  SealState,
  SealStateInfo,
  SealEvent,
  SealEventType,
  SealHistoryEntry,
} from "./states.js";

export {
  SEAL_STATES,
  SEAL_TRANSITIONS,
  ALL_SEAL_STATES,
} from "./states.js";

// Threat model types
export type {
  ThreatSeverity,
  ThreatCategory,
  ThreatDefinition,
  ThreatTestVector,
} from "./threats.js";
