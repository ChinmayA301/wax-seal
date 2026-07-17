// ============================================================
// WAX SEAL FRAMEWORK — ENVELOPE VALIDATORS
// Validation logic for seal envelopes and chains
// ============================================================

import type { SealEnvelope, SealDocument } from "@wax-seal/types";
import { SEAL_TRANSITIONS } from "@wax-seal/types";
import type { SealState } from "@wax-seal/types";

/** Result of a validation check */
export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

/**
 * Validate a seal envelope's structural integrity.
 * Checks required fields, type constraints, and internal consistency.
 */
export function validateEnvelope(envelope: SealEnvelope): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Required fields
  if (!envelope.seal_id || envelope.seal_id.trim().length === 0) {
    errors.push("seal_id is required");
  }

  // Identity validation
  if (!envelope.identity.issuer?.trim()) {
    errors.push("identity.issuer is required");
  }
  if (!envelope.identity.issuer_type) {
    errors.push("identity.issuer_type is required");
  }
  if (!envelope.identity.org?.trim()) {
    warnings.push("identity.org is not set (recommended for organizational attribution)");
  }

  // Integrity validation
  if (!envelope.integrity.content_hash?.trim()) {
    errors.push("integrity.content_hash is required");
  }
  if (!envelope.integrity.algorithm) {
    errors.push("integrity.algorithm is required");
  }
  if (!envelope.integrity.signature?.trim()) {
    errors.push("integrity.signature is required for sealed states");
  }

  // Meta validation
  if (!envelope.meta.created_at) {
    errors.push("meta.created_at is required");
  }

  // State-specific checks
  const state = envelope.visibility.seal_state;
  if (state !== "DRAFT" && !envelope.meta.sealed_at) {
    warnings.push("meta.sealed_at should be set for non-draft seals");
  }
  if (state === "BROKEN" && !envelope.meta.broken_at) {
    warnings.push("meta.broken_at should be set when seal is broken");
  }
  if (state === "RESEALED" && !envelope.meta.resealed_at) {
    warnings.push("meta.resealed_at should be set when seal is resealed");
  }

  // Countersigner check
  if (state === "COUNTERSIGNED" && envelope.authority.countersigners.length === 0) {
    errors.push("COUNTERSIGNED state requires at least one countersigner");
  }

  // Version chain consistency
  if (envelope.integrity.prev_seal_id) {
    if (!envelope.integrity.version_chain.includes(envelope.integrity.prev_seal_id)) {
      errors.push("prev_seal_id must exist in version_chain");
    }
  }

  // Expiry check
  if (envelope.authority.expires_at) {
    const expiry = new Date(envelope.authority.expires_at);
    if (expiry < new Date()) {
      warnings.push("Seal has expired");
    }
  }

  return { valid: errors.length === 0, errors, warnings };
}

/**
 * Validate a seal document (with version).
 */
export function validateDocument(doc: SealDocument): ValidationResult {
  const result = validateEnvelope(doc.envelope);

  if (!doc.version) {
    result.errors.push("Document version is required");
    result.valid = false;
  }

  return result;
}

/**
 * Validate a chain of seal envelopes for integrity.
 * Verifies version_chain continuity and state transition validity.
 */
export function validateChain(envelopes: SealEnvelope[]): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (envelopes.length === 0) {
    errors.push("Chain must contain at least one envelope");
    return { valid: false, errors, warnings };
  }

  for (let i = 1; i < envelopes.length; i++) {
    const prev = envelopes[i - 1];
    const curr = envelopes[i];

    // Check chain linkage
    if (curr.integrity.prev_seal_id !== prev.seal_id) {
      errors.push(
        `Chain break at index ${i}: prev_seal_id (${curr.integrity.prev_seal_id}) does not match previous seal_id (${prev.seal_id})`
      );
    }

    // Check state transition validity
    const prevState = prev.visibility.seal_state;
    const currState = curr.visibility.seal_state;
    const validTargets = SEAL_TRANSITIONS[prevState as SealState];
    if (!validTargets.includes(currState as SealState)) {
      errors.push(
        `Invalid transition at index ${i}: ${prevState} → ${currState}`
      );
    }
  }

  return { valid: errors.length === 0, errors, warnings };
}

/**
 * Detect tampering by comparing content against stored hash.
 * Returns true if tampering is detected (hashes don't match).
 */
export function detectTampering(
  envelope: SealEnvelope,
  currentContentHash: string
): boolean {
  return envelope.integrity.content_hash !== currentContentHash;
}
