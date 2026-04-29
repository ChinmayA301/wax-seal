// ============================================================
// WAX SEAL FRAMEWORK — THREAT MODEL TYPES
// Structured threat definitions derived from the spec
// ============================================================

/** Severity classification for a threat */
export type ThreatSeverity = "critical" | "high" | "medium" | "low";

/** Category of attack vector */
export type ThreatCategory =
  | "impersonation"
  | "tampering"
  | "provenance"
  | "authorization"
  | "integrity";

/** A structured threat definition */
export interface ThreatDefinition {
  /** Unique identifier */
  id: string;
  /** Human-readable threat name */
  name: string;
  /** Attack category */
  category: ThreatCategory;
  /** Severity rating */
  severity: ThreatSeverity;
  /** How the framework mitigates this threat */
  mitigation: string;
  /** Description of how to test for this threat */
  testApproach: string;
  /** Which seal envelope fields are relevant */
  relevantFields: string[];
}

/** A test vector for validating threat mitigations */
export interface ThreatTestVector {
  /** Reference to the threat ID */
  threatId: string;
  /** Description of the test scenario */
  description: string;
  /** Whether this is an attack or defense test */
  type: "attack" | "defense";
  /** Expected outcome */
  expectedResult: "pass" | "fail" | "detect";
}
