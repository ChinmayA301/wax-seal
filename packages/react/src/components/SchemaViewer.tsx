// ============================================================
// WAX SEAL REACT — SchemaViewer Component
// Collapsible JSON schema viewer
// ============================================================

import { useState } from "react";

export interface SchemaViewerProps {
  /** JSON schema object to display */
  schema?: Record<string, unknown>;
  /** Initial expanded state */
  expanded?: boolean;
  /** Additional CSS class name */
  className?: string;
}

const DEFAULT_SCHEMA = {
  version: "0.1.0",
  envelope: {
    seal_id: "uuid-v4",
    identity: {
      issuer: "string",
      issuer_type: "enum: person | team | org | service | agent",
      org: "string",
      role: "string",
    },
    provenance: {
      device_fingerprint: "sha256",
      software: "string",
      workflow_path: "string[]",
      source_repo: "string?",
      geo_region: "string?",
    },
    integrity: {
      content_hash: "sha256",
      algorithm: "enum: ed25519 | ecdsa-p256 | rsa-pss",
      signature: "base64",
      prev_seal_id: "uuid?",
      version_chain: "seal_id[]",
    },
    authority: {
      policy_scope: "string",
      privilege_level: "enum: draft | internal | external | legal",
      countersigners: "identity[]",
      expires_at: "ISO8601?",
    },
    visibility: {
      seal_state: "enum: DRAFT | SEALED_INT | SEALED_EXT | ...",
      ai_involvement: "enum: none | drafted | reviewed | translated | summarized",
      display_insignia: "string",
      trust_tier: "enum: unverified | standard | elevated | critical",
    },
    meta: {
      created_at: "ISO8601",
      sealed_at: "ISO8601?",
      broken_at: "ISO8601?",
      resealed_at: "ISO8601?",
    },
  },
};

export function SchemaViewer({ schema, expanded: initialExpanded = false, className }: SchemaViewerProps) {
  const [expanded, setExpanded] = useState(initialExpanded);
  const displaySchema = schema || DEFAULT_SCHEMA;

  return (
    <div className={className}>
      <button
        className="schemaViewer__toggle"
        onClick={() => setExpanded(!expanded)}
      >
        {expanded ? "▾ Hide" : "▸ Show"} Seal Envelope Schema
      </button>
      {expanded && (
        <pre className="schemaViewer__pre">
          {JSON.stringify(displaySchema, null, 2)}
        </pre>
      )}
    </div>
  );
}
