// ============================================================
// WAX SEAL CLI — ENVELOPE HELPERS
// Create, mutate, and serialize seal envelopes
// ============================================================

import { readFileSync, writeFileSync } from "node:fs";
import type {
  SealEnvelope, SealDocument,
  IssuerType, SignatureAlgorithm, PrivilegeLevel,
  AiInvolvement, TrustTier, SealState,
} from "@wax-seal/types";
import { sha256, signData, loadPrivateKey } from "./crypto.js";
import { generateSealId } from "@wax-seal/state-machine";

export interface CreateEnvelopeOptions {
  filePath: string;
  issuer: string;
  issuerType: IssuerType;
  org: string;
  role: string;
  policyScope: string;
  privilege: PrivilegeLevel;
  aiInvolvement: AiInvolvement;
  trustTier: TrustTier;
  displayInsignia?: string;
  privateKeyPath?: string;
}

/**
 * Create a new seal envelope for a file.
 */
export function createEnvelope(opts: CreateEnvelopeOptions): SealDocument {
  const content = readFileSync(opts.filePath);
  const contentHash = sha256(content);
  const sealId = generateSealId();
  const now = new Date().toISOString();

  const privateKey = loadPrivateKey(opts.privateKeyPath);

  // Sign the content hash + seal metadata
  const sigPayload = JSON.stringify({
    seal_id: sealId,
    content_hash: contentHash,
    issuer: opts.issuer,
    created_at: now,
  });
  const signature = signData(sigPayload, privateKey);

  const envelope: SealEnvelope = {
    seal_id: sealId,
    identity: {
      issuer: opts.issuer,
      issuer_type: opts.issuerType,
      org: opts.org,
      role: opts.role,
    },
    provenance: {
      device_fingerprint: sha256(Buffer.from(`${process.platform}-${process.arch}-${Date.now()}`)),
      software: `wax-seal-cli/0.1.0`,
      workflow_path: ["wax-seal-cli"],
    },
    integrity: {
      content_hash: contentHash,
      algorithm: "ed25519" as SignatureAlgorithm,
      signature,
      version_chain: [sealId],
    },
    authority: {
      policy_scope: opts.policyScope,
      privilege_level: opts.privilege,
      countersigners: [],
    },
    visibility: {
      seal_state: "SEALED_INT" as SealState,
      ai_involvement: opts.aiInvolvement,
      display_insignia: opts.displayInsignia || opts.org,
      trust_tier: opts.trustTier,
    },
    meta: {
      created_at: now,
      sealed_at: now,
    },
  };

  return { version: "0.1.0", envelope };
}

/**
 * Write a seal document to a .seal.json file.
 */
export function writeSealFile(doc: SealDocument, outputPath: string): void {
  writeFileSync(outputPath, JSON.stringify(doc, null, 2), "utf-8");
}

/**
 * Read a seal document from a .seal.json file.
 */
export function readSealFile(path: string): SealDocument {
  let raw: string;
  try {
    raw = readFileSync(path, "utf-8");
  } catch {
    throw new Error(
      `Seal envelope not found: ${path}\n  Run 'wax-seal seal <file> --issuer <name>' to create one, or pass --seal <path>.`
    );
  }
  try {
    return JSON.parse(raw) as SealDocument;
  } catch {
    throw new Error(`Seal envelope is not valid JSON: ${path}`);
  }
}

/**
 * Transition a seal to BROKEN state.
 */
export function breakSeal(doc: SealDocument, _reason: string, _actor: string): SealDocument {
  return {
    ...doc,
    envelope: {
      ...doc.envelope,
      visibility: {
        ...doc.envelope.visibility,
        seal_state: "BROKEN" as SealState,
      },
      meta: {
        ...doc.envelope.meta,
        broken_at: new Date().toISOString(),
      },
    },
  };
}

/**
 * Reseal a broken seal with a new signature.
 */
export function resealEnvelope(
  doc: SealDocument,
  _actor: string,
  privateKeyPath?: string
): SealDocument {
  const newSealId = generateSealId();
  const now = new Date().toISOString();
  const privateKey = loadPrivateKey(privateKeyPath);

  const sigPayload = JSON.stringify({
    seal_id: newSealId,
    prev_seal_id: doc.envelope.seal_id,
    content_hash: doc.envelope.integrity.content_hash,
    resealed_at: now,
  });
  const signature = signData(sigPayload, privateKey);

  return {
    ...doc,
    envelope: {
      ...doc.envelope,
      seal_id: newSealId,
      integrity: {
        ...doc.envelope.integrity,
        signature,
        prev_seal_id: doc.envelope.seal_id,
        version_chain: [...doc.envelope.integrity.version_chain, newSealId],
      },
      visibility: {
        ...doc.envelope.visibility,
        seal_state: "RESEALED" as SealState,
      },
      meta: {
        ...doc.envelope.meta,
        resealed_at: now,
      },
    },
  };
}
