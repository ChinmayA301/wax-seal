// ============================================================
// WAX SEAL FRAMEWORK — THREAT DEFINITIONS
// Structured threat model derived from the spec's THREATS array
// ============================================================

import type { ThreatDefinition } from "@wax-seal/types";

export const THREATS: ThreatDefinition[] = [
  {
    id: "THREAT-001",
    name: "Phishing impersonation",
    category: "impersonation",
    severity: "critical",
    mitigation:
      "Visible identity + provenance layers make unsigned messages conspicuously bare",
    testApproach:
      "Attempt to deliver an unsigned message alongside sealed messages and verify the recipient can visually distinguish them",
    relevantFields: [
      "identity.issuer",
      "identity.issuer_type",
      "identity.org",
      "provenance.device_fingerprint",
    ],
  },
  {
    id: "THREAT-002",
    name: "Silent document tampering",
    category: "tampering",
    severity: "critical",
    mitigation:
      "Seal-break event is logged and visually surfaced to all downstream recipients",
    testApproach:
      "Modify sealed content and verify the content_hash mismatch triggers a BROKEN state transition",
    relevantFields: [
      "integrity.content_hash",
      "integrity.signature",
      "visibility.seal_state",
    ],
  },
  {
    id: "THREAT-003",
    name: "AI content laundering",
    category: "provenance",
    severity: "high",
    mitigation:
      "AI involvement field tracks generation/review provenance through the chain",
    testApproach:
      "Create AI-generated content and verify ai_involvement field is preserved through seal, countersign, and reseal operations",
    relevantFields: [
      "visibility.ai_involvement",
      "identity.issuer_type",
      "provenance.workflow_path",
    ],
  },
  {
    id: "THREAT-004",
    name: "Approval forgery",
    category: "authorization",
    severity: "critical",
    mitigation:
      "Counter-signature chain with cryptographic binding prevents retroactive insertion",
    testApproach:
      "Attempt to insert a countersigner retroactively into an existing seal chain and verify cryptographic validation fails",
    relevantFields: [
      "authority.countersigners",
      "integrity.signature",
      "integrity.version_chain",
    ],
  },
  {
    id: "THREAT-005",
    name: "Export decay",
    category: "integrity",
    severity: "high",
    mitigation:
      "Seal envelope travels with content; broken rendering = broken seal = visible distrust",
    testApproach:
      "Serialize and deserialize the seal envelope through various formats (JSON, PDF metadata, email headers) and verify all fields survive round-trip",
    relevantFields: [
      "integrity.content_hash",
      "integrity.version_chain",
      "meta.created_at",
      "meta.sealed_at",
    ],
  },
];

/**
 * Look up a threat by its ID.
 */
export function getThreatById(id: string): ThreatDefinition | undefined {
  return THREATS.find((t) => t.id === id);
}

/**
 * Filter threats by category.
 */
export function getThreatsByCategory(
  category: ThreatDefinition["category"]
): ThreatDefinition[] {
  return THREATS.filter((t) => t.category === category);
}

/**
 * Filter threats by severity.
 */
export function getThreatsBySeverity(
  severity: ThreatDefinition["severity"]
): ThreatDefinition[] {
  return THREATS.filter((t) => t.severity === severity);
}
