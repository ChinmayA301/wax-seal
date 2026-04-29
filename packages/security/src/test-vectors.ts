// ============================================================
// WAX SEAL FRAMEWORK — TEST VECTORS
// Attack/defense scenarios for each threat
// ============================================================

import type { ThreatTestVector } from "@wax-seal/types";

export const TEST_VECTORS: ThreatTestVector[] = [
  // THREAT-001: Phishing impersonation
  {
    threatId: "THREAT-001",
    description: "Unsigned message should be visually distinguishable from sealed messages",
    type: "defense",
    expectedResult: "pass",
  },
  {
    threatId: "THREAT-001",
    description: "Forged issuer identity should fail signature verification",
    type: "attack",
    expectedResult: "fail",
  },
  {
    threatId: "THREAT-001",
    description: "Valid sealed message with correct identity passes verification",
    type: "defense",
    expectedResult: "pass",
  },

  // THREAT-002: Silent document tampering
  {
    threatId: "THREAT-002",
    description: "Modified content should cause content_hash mismatch",
    type: "attack",
    expectedResult: "detect",
  },
  {
    threatId: "THREAT-002",
    description: "Tampered content should trigger BROKEN state transition",
    type: "attack",
    expectedResult: "detect",
  },
  {
    threatId: "THREAT-002",
    description: "Unmodified sealed content passes hash verification",
    type: "defense",
    expectedResult: "pass",
  },

  // THREAT-003: AI content laundering
  {
    threatId: "THREAT-003",
    description: "AI-generated content should retain ai_involvement=drafted through seal chain",
    type: "defense",
    expectedResult: "pass",
  },
  {
    threatId: "THREAT-003",
    description: "Attempt to clear ai_involvement field should fail validation",
    type: "attack",
    expectedResult: "fail",
  },

  // THREAT-004: Approval forgery
  {
    threatId: "THREAT-004",
    description: "Retroactively inserted countersigner should fail chain validation",
    type: "attack",
    expectedResult: "fail",
  },
  {
    threatId: "THREAT-004",
    description: "Valid countersign chain with matching signatures passes",
    type: "defense",
    expectedResult: "pass",
  },

  // THREAT-005: Export decay
  {
    threatId: "THREAT-005",
    description: "Seal envelope survives JSON serialization round-trip",
    type: "defense",
    expectedResult: "pass",
  },
  {
    threatId: "THREAT-005",
    description: "Corrupted serialization should be detectable",
    type: "attack",
    expectedResult: "detect",
  },
];

/**
 * Get all test vectors for a specific threat.
 */
export function getVectorsForThreat(threatId: string): ThreatTestVector[] {
  return TEST_VECTORS.filter((v) => v.threatId === threatId);
}

/**
 * Get all attack-type test vectors.
 */
export function getAttackVectors(): ThreatTestVector[] {
  return TEST_VECTORS.filter((v) => v.type === "attack");
}

/**
 * Get all defense-type test vectors.
 */
export function getDefenseVectors(): ThreatTestVector[] {
  return TEST_VECTORS.filter((v) => v.type === "defense");
}
