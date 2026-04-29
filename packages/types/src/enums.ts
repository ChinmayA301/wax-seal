// ============================================================
// WAX SEAL FRAMEWORK — ENUMS
// Shared enumerated types derived from the SEAL_SCHEMA spec
// ============================================================

/** Type of entity that issued the seal */
export enum IssuerType {
  Person = "person",
  Team = "team",
  Org = "org",
  Service = "service",
  Agent = "agent",
}

/** Cryptographic signature algorithm */
export enum SignatureAlgorithm {
  Ed25519 = "ed25519",
  EcdsaP256 = "ecdsa-p256",
  RsaPss = "rsa-pss",
}

/** Authorization scope level */
export enum PrivilegeLevel {
  Draft = "draft",
  Internal = "internal",
  External = "external",
  Legal = "legal",
}

/** Level of AI involvement in content creation */
export enum AiInvolvement {
  None = "none",
  Drafted = "drafted",
  Reviewed = "reviewed",
  Translated = "translated",
  Summarized = "summarized",
}

/** Trust tier for the sealed content */
export enum TrustTier {
  Unverified = "unverified",
  Standard = "standard",
  Elevated = "elevated",
  Critical = "critical",
}

/** Seal lifecycle states */
export enum SealStateEnum {
  Draft = "DRAFT",
  SealedInternal = "SEALED_INT",
  SealedExternal = "SEALED_EXT",
  Countersigned = "COUNTERSIGNED",
  Broken = "BROKEN",
  Invalidated = "INVALIDATED",
  Resealed = "RESEALED",
}
