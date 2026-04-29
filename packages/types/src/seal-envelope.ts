// ============================================================
// WAX SEAL FRAMEWORK — SEAL ENVELOPE INTERFACES
// Core data structures derived from SEAL_SCHEMA
// ============================================================

import type {
  IssuerType,
  SignatureAlgorithm,
  PrivilegeLevel,
  AiInvolvement,
  TrustTier,
} from "./enums.js";
import type { SealState } from "./states.js";

/** Identity block — who created the seal */
export interface SealIdentity {
  /** Person, service, or agent identifier */
  issuer: string;
  /** Type of issuing entity */
  issuer_type: IssuerType;
  /** Organizational context */
  org: string;
  /** Role at time of sealing */
  role: string;
}

/** Provenance block — where and how the content originated */
export interface SealProvenance {
  /** SHA-256 anonymized device hash */
  device_fingerprint: string;
  /** Originating application name */
  software: string;
  /** Ordered list of systems touched */
  workflow_path: string[];
  /** Git commit or document version reference */
  source_repo?: string;
  /** ISO 3166-1 region code */
  geo_region?: string;
}

/** Integrity block — cryptographic binding */
export interface SealIntegrity {
  /** SHA-256 hash of sealed content */
  content_hash: string;
  /** Signature algorithm used */
  algorithm: SignatureAlgorithm;
  /** Base64-encoded cryptographic signature */
  signature: string;
  /** Chain reference if resealed (previous seal ID) */
  prev_seal_id?: string;
  /** Full version chain history of seal IDs */
  version_chain: string[];
}

/** Authority block — what the seal authorizes */
export interface SealAuthority {
  /** Scope of authorization (what this seal covers) */
  policy_scope: string;
  /** Privilege level of the seal */
  privilege_level: PrivilegeLevel;
  /** Additional counter-signers */
  countersigners: SealIdentity[];
  /** Optional expiry timestamp (ISO 8601) */
  expires_at?: string;
}

/** Visibility block — display and trust metadata */
export interface SealVisibility {
  /** Current seal lifecycle state */
  seal_state: SealState;
  /** Level of AI involvement in content creation */
  ai_involvement: AiInvolvement;
  /** Organization symbol/mark identifier for display */
  display_insignia: string;
  /** Trust tier classification */
  trust_tier: TrustTier;
}

/** Meta block — temporal markers */
export interface SealMeta {
  /** When the envelope was created (ISO 8601) */
  created_at: string;
  /** When the content was sealed (ISO 8601) */
  sealed_at?: string;
  /** When the seal was broken (ISO 8601) */
  broken_at?: string;
  /** When the seal was re-applied (ISO 8601) */
  resealed_at?: string;
}

/** Complete seal envelope — the core data structure */
export interface SealEnvelope {
  /** Unique identifier (UUID v4) */
  seal_id: string;
  /** Identity of the issuer */
  identity: SealIdentity;
  /** Content provenance metadata */
  provenance: SealProvenance;
  /** Cryptographic integrity data */
  integrity: SealIntegrity;
  /** Authorization scope and permissions */
  authority: SealAuthority;
  /** Display and visibility metadata */
  visibility: SealVisibility;
  /** Temporal metadata */
  meta: SealMeta;
}

/** Top-level seal document with version */
export interface SealDocument {
  /** Schema version */
  version: string;
  /** The seal envelope */
  envelope: SealEnvelope;
}
