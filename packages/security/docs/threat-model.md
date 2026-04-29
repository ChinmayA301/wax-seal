# Wax Seal Cybersecurity — Threat Model

> Auto-generated from `@wax-seal/security` threat definitions.

## Overview

The Wax Seal Framework addresses five core threat vectors that undermine trust in digital documents and communications. Each threat is mitigated through a combination of cryptographic integrity, visible provenance, and state-machine-enforced lifecycle semantics.

---

## THREAT-001: Phishing Impersonation

| Field | Value |
|-------|-------|
| **Category** | Impersonation |
| **Severity** | 🔴 Critical |
| **Relevant Fields** | `identity.issuer`, `identity.issuer_type`, `identity.org`, `provenance.device_fingerprint` |

**Attack:** An adversary impersonates a trusted sender to deliver malicious content.

**Mitigation:** Visible identity + provenance layers make unsigned messages conspicuously bare. When seals are the norm, the absence of a seal is itself a warning signal — analogous to the absence of HTTPS in browsers.

**Test Approach:** Attempt to deliver an unsigned message alongside sealed messages and verify the recipient can visually distinguish them.

---

## THREAT-002: Silent Document Tampering

| Field | Value |
|-------|-------|
| **Category** | Tampering |
| **Severity** | 🔴 Critical |
| **Relevant Fields** | `integrity.content_hash`, `integrity.signature`, `visibility.seal_state` |

**Attack:** Content is modified after sealing without the recipient's knowledge.

**Mitigation:** Seal-break event is logged and visually surfaced to all downstream recipients. The content hash (SHA-256) ensures any byte-level change is detectable. State machine enforces that tampered content transitions to BROKEN state.

**Test Approach:** Modify sealed content and verify the content_hash mismatch triggers a BROKEN state transition.

---

## THREAT-003: AI Content Laundering

| Field | Value |
|-------|-------|
| **Category** | Provenance |
| **Severity** | 🟠 High |
| **Relevant Fields** | `visibility.ai_involvement`, `identity.issuer_type`, `provenance.workflow_path` |

**Attack:** AI-generated content is presented as human-authored by stripping AI provenance markers.

**Mitigation:** AI involvement field tracks generation/review provenance through the chain. The field is immutable once sealed — it cannot be downgraded from "drafted" to "none" without breaking the seal.

**Test Approach:** Create AI-generated content and verify ai_involvement field is preserved through seal, countersign, and reseal operations.

---

## THREAT-004: Approval Forgery

| Field | Value |
|-------|-------|
| **Category** | Authorization |
| **Severity** | 🔴 Critical |
| **Relevant Fields** | `authority.countersigners`, `integrity.signature`, `integrity.version_chain` |

**Attack:** A countersigner is retroactively added to an existing seal chain to fabricate approval.

**Mitigation:** Counter-signature chain with cryptographic binding prevents retroactive insertion. Each countersign creates a new signature over the existing envelope, forming a hash chain that is verifiable end-to-end.

**Test Approach:** Attempt to insert a countersigner retroactively into an existing seal chain and verify cryptographic validation fails.

---

## THREAT-005: Export Decay

| Field | Value |
|-------|-------|
| **Category** | Integrity |
| **Severity** | 🟠 High |
| **Relevant Fields** | `integrity.content_hash`, `integrity.version_chain`, `meta.created_at`, `meta.sealed_at` |

**Attack:** Seal metadata is lost or corrupted when documents are exported between systems (e.g., PDF → email → cloud storage).

**Mitigation:** Seal envelope travels with content; broken rendering = broken seal = visible distrust. The envelope is designed as a portable JSON sidecar that can be embedded in PDF metadata (XMP), email headers, HTTP headers, or as a detached `.seal.json` file.

**Test Approach:** Serialize and deserialize the seal envelope through various formats and verify all fields survive round-trip.

---

## Prior Art

| Standard | Relationship |
|----------|-------------|
| C2PA | Content credentials — Wax Seal extends with state-machine semantics |
| DKIM/ARC | Email authentication — similar chain-of-custody model |
| Sigstore | Keyless code signing — complementary supply chain approach |
| STIX/TAXII | Threat intelligence sharing — structured threat format reference |
| W3C Verifiable Credentials | Decentralized identity — aligned assertion model |
| OpenPubkey | Token-to-key binding — related cryptographic approach |
