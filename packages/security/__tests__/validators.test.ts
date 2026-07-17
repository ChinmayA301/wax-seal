// ============================================================
// WAX SEAL — SECURITY VALIDATOR TESTS
// ============================================================

import { describe, it, expect } from "vitest";
import { validateEnvelope, validateChain, detectTampering } from "../src/validators.js";
import { THREATS, getThreatById, getThreatsByCategory, getThreatsBySeverity } from "../src/threats.js";
import { TEST_VECTORS, getVectorsForThreat, getAttackVectors, getDefenseVectors } from "../src/test-vectors.js";
import type { SealEnvelope } from "@wax-seal/types";

function createValidEnvelope(overrides: Partial<SealEnvelope> = {}): SealEnvelope {
  return {
    seal_id: "test-seal-001",
    identity: {
      issuer: "J. Chen",
      issuer_type: "person" as any,
      org: "Acme Corp",
      role: "CFO",
    },
    provenance: {
      device_fingerprint: "abc123",
      software: "wax-seal-cli/0.1.0",
      workflow_path: ["cli"],
    },
    integrity: {
      content_hash: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
      algorithm: "ed25519" as any,
      signature: "dGVzdHNpZw==",
      version_chain: ["test-seal-001"],
    },
    authority: {
      policy_scope: "general",
      privilege_level: "internal" as any,
      countersigners: [],
    },
    visibility: {
      seal_state: "SEALED_INT" as any,
      ai_involvement: "none" as any,
      display_insignia: "Acme",
      trust_tier: "standard" as any,
    },
    meta: {
      created_at: new Date().toISOString(),
      sealed_at: new Date().toISOString(),
    },
    ...overrides,
  };
}

describe("Envelope Validation", () => {
  it("validates a well-formed envelope", () => {
    const result = validateEnvelope(createValidEnvelope());
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it("rejects envelope with missing seal_id", () => {
    const result = validateEnvelope(createValidEnvelope({ seal_id: "" }));
    expect(result.valid).toBe(false);
    expect(result.errors).toContain("seal_id is required");
  });

  it("warns about missing sealed_at for non-draft states", () => {
    const env = createValidEnvelope();
    env.meta.sealed_at = undefined;
    const result = validateEnvelope(env);
    expect(result.warnings.length).toBeGreaterThan(0);
  });

  it("treats a missing org as a warning, not a hard error (individual issuers)", () => {
    const env = createValidEnvelope();
    env.identity.org = "";
    const result = validateEnvelope(env);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
    expect(result.warnings.some((w) => w.includes("identity.org"))).toBe(true);
  });

  it("errors when COUNTERSIGNED state has no countersigners", () => {
    const env = createValidEnvelope();
    env.visibility.seal_state = "COUNTERSIGNED";
    env.authority.countersigners = [];
    const result = validateEnvelope(env);
    expect(result.valid).toBe(false);
    expect(result.errors).toContain("COUNTERSIGNED state requires at least one countersigner");
  });
});

describe("Chain Validation", () => {
  it("validates a single-envelope chain", () => {
    const result = validateChain([createValidEnvelope()]);
    expect(result.valid).toBe(true);
  });

  it("detects chain break in multi-envelope chain", () => {
    const e1 = createValidEnvelope({ seal_id: "seal-1" });
    e1.visibility.seal_state = "SEALED_INT";
    const e2 = createValidEnvelope({ seal_id: "seal-2" });
    e2.integrity.prev_seal_id = "wrong-id";
    e2.visibility.seal_state = "SEALED_EXT";
    const result = validateChain([e1, e2]);
    expect(result.valid).toBe(false);
  });

  it("rejects empty chain", () => {
    const result = validateChain([]);
    expect(result.valid).toBe(false);
  });
});

describe("Tampering Detection", () => {
  it("detects content modification", () => {
    const env = createValidEnvelope();
    expect(detectTampering(env, "different-hash")).toBe(true);
  });

  it("passes for unmodified content", () => {
    const env = createValidEnvelope();
    expect(detectTampering(env, env.integrity.content_hash)).toBe(false);
  });
});

describe("Threat Definitions", () => {
  it("contains all 5 threats", () => {
    expect(THREATS).toHaveLength(5);
  });

  it("can look up threats by ID", () => {
    const t = getThreatById("THREAT-001");
    expect(t).toBeDefined();
    expect(t!.name).toBe("Phishing impersonation");
  });

  it("filters by category", () => {
    const critical = getThreatsByCategory("impersonation");
    expect(critical.length).toBeGreaterThan(0);
  });

  it("filters by severity", () => {
    const criticals = getThreatsBySeverity("critical");
    expect(criticals.length).toBeGreaterThanOrEqual(3);
  });
});

describe("Test Vectors", () => {
  it("has vectors for every threat", () => {
    for (const threat of THREATS) {
      const vectors = getVectorsForThreat(threat.id);
      expect(vectors.length).toBeGreaterThan(0);
    }
  });

  it("has both attack and defense vectors", () => {
    expect(getAttackVectors().length).toBeGreaterThan(0);
    expect(getDefenseVectors().length).toBeGreaterThan(0);
  });
});
