import { useState } from "react";
import type {
  SealState,
  SealHistoryEntry,
  ThreatDefinition,
} from "@wax-seal/types";
import {
  SEAL_STATES,
  SEAL_TRANSITIONS,
} from "@wax-seal/types";
import {
  THREATS,
} from "@wax-seal/security";
import {
  getValidEvents,
  getValidTransitions,
  isTerminalState,
} from "@wax-seal/state-machine";

// ── Demo Data ────────────────────────────────────────────────

const DEMO_DOCS = [
  {
    id: 1,
    title: "Q4 Board Report",
    issuer: "CFO Office",
    issuerType: "team",
    org: "Acme Corp",
    state: "SEALED_EXT" as SealState,
    ai: "none",
    trust: "critical",
    privilege: "external",
    history: [
      { state: "DRAFT" as SealState, time: "2026-03-28T09:00:00Z", actor: "J. Chen" },
      { state: "SEALED_INT" as SealState, time: "2026-03-29T14:30:00Z", actor: "J. Chen" },
      { state: "COUNTERSIGNED" as SealState, time: "2026-03-30T10:15:00Z", actor: "M. Patel (CEO)" },
      { state: "SEALED_EXT" as SealState, time: "2026-03-31T08:00:00Z", actor: "Legal Review" },
    ],
  },
  {
    id: 2,
    title: "AI Market Analysis",
    issuer: "Research Agent v2.4",
    issuerType: "agent",
    org: "Acme Corp",
    state: "SEALED_INT" as SealState,
    ai: "drafted",
    trust: "standard",
    privilege: "internal",
    history: [
      { state: "DRAFT" as SealState, time: "2026-04-01T06:00:00Z", actor: "Agent v2.4" },
      { state: "SEALED_INT" as SealState, time: "2026-04-01T11:00:00Z", actor: "K. Novak (review)" },
    ],
  },
  {
    id: 3,
    title: "Vendor NDA Amendment",
    issuer: "Legal Ops",
    issuerType: "team",
    org: "Acme Corp",
    state: "BROKEN" as SealState,
    ai: "none",
    trust: "elevated",
    privilege: "external",
    history: [
      { state: "DRAFT" as SealState, time: "2026-03-15T10:00:00Z", actor: "R. Sharma" },
      { state: "SEALED_INT" as SealState, time: "2026-03-16T09:00:00Z", actor: "R. Sharma" },
      { state: "SEALED_EXT" as SealState, time: "2026-03-18T14:00:00Z", actor: "Legal Review" },
      { state: "BROKEN" as SealState, time: "2026-04-02T16:45:00Z", actor: "External Party Edit" },
    ],
  },
];

const SEAL_SCHEMA = {
  version: "0.1.0",
  envelope: {
    seal_id: "uuid-v4",
    identity: { issuer: "string", issuer_type: "enum: person | team | org | service | agent", org: "string", role: "string" },
    provenance: { device_fingerprint: "sha256", software: "string", workflow_path: "string[]", source_repo: "string?", geo_region: "string?" },
    integrity: { content_hash: "sha256", algorithm: "enum: ed25519 | ecdsa-p256 | rsa-pss", signature: "base64", prev_seal_id: "uuid?", version_chain: "seal_id[]" },
    authority: { policy_scope: "string", privilege_level: "enum: draft | internal | external | legal", countersigners: "identity[]", expires_at: "ISO8601?" },
    visibility: { seal_state: "enum: DRAFT | SEALED_INT | ...", ai_involvement: "enum: none | drafted | reviewed | translated | summarized", display_insignia: "string", trust_tier: "enum: unverified | standard | elevated | critical" },
    meta: { created_at: "ISO8601", sealed_at: "ISO8601?", broken_at: "ISO8601?", resealed_at: "ISO8601?" },
  },
};

const AI_LABELS: Record<string, string | null> = {
  none: null, drafted: "AI Drafted", reviewed: "AI Reviewed", translated: "AI Translated", summarized: "AI Summary",
};

// ── Components ───────────────────────────────────────────────

function SealBadge({ state, size = "md", pulse = false }: { state: SealState; size?: "sm" | "md" | "lg"; pulse?: boolean }) {
  const s = SEAL_STATES[state];
  const dims = { sm: { dim: 32, fs: 14 }, md: { dim: 56, fs: 24 }, lg: { dim: 80, fs: 36 } };
  const d = dims[size];
  return (
    <div
      className={`sealBadge ${pulse ? "sealBadge--pulse" : ""}`}
      style={{
        width: d.dim, height: d.dim,
        background: `radial-gradient(circle at 35% 35%, ${s.color}44, ${s.color}22)`,
        border: `2px solid ${s.color}`,
        fontSize: d.fs, color: s.color,
        boxShadow: state === "BROKEN" ? `0 0 12px ${s.color}66` : `0 2px 8px ${s.color}33`,
      }}
      role="img" aria-label={`Seal: ${s.label}`}
    >
      {s.icon}
    </div>
  );
}

function DocumentsTab() {
  const [selectedDoc, setSelectedDoc] = useState(0);
  const doc = DEMO_DOCS[selectedDoc];
  const s = SEAL_STATES[doc.state];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div className="section-label">Simulated document inbox — tap to inspect seal chain</div>

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {DEMO_DOCS.map((d, i) => {
          const ds = SEAL_STATES[d.state];
          return (
            <div
              key={d.id}
              className={`card card--interactive ${selectedDoc === i ? "card--selected" : ""}`}
              style={{
                borderColor: selectedDoc === i ? ds.color : undefined,
                background: selectedDoc === i ? ds.color + "08" : undefined,
              }}
              onClick={() => setSelectedDoc(i)}
            >
              <div className="doc-card">
                <SealBadge state={d.state} size="sm" pulse={d.state === "BROKEN"} />
                <div className="doc-card__body">
                  <div className="doc-card__title">{d.title}</div>
                  <div className="doc-card__subtitle">{d.issuer} · {ds.label}</div>
                  <div className="doc-card__tags">
                    <span className="tag" style={{ background: ds.color + "18", color: ds.color }}>{d.trust}</span>
                    <span className="tag tag--neutral">{d.privilege}</span>
                    {AI_LABELS[d.ai] && <span className="tag tag--ai">{AI_LABELS[d.ai]}</span>}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Detail panel */}
      <div className="card detail" style={{ borderColor: s.color + "33" }}>
        <div className="detail__header">
          <SealBadge state={doc.state} size="lg" pulse={doc.state === "BROKEN"} />
          <div>
            <div className="detail__title">{doc.title}</div>
            <div className="detail__state" style={{ color: s.color }}>{s.label}</div>
          </div>
        </div>

        <div className="detail__grid">
          {([
            ["Issuer", doc.issuer], ["Type", doc.issuerType], ["Org", doc.org],
            ["Trust", doc.trust], ["Scope", doc.privilege], ["AI", doc.ai === "none" ? "No AI" : doc.ai],
          ] as const).map(([label, value]) => (
            <div key={label}>
              <div className="detail__field-label">{label}</div>
              <div className="detail__field-value">{value}</div>
            </div>
          ))}
        </div>

        <div className="section-label">Chain of Custody</div>
        <div className="timeline">
          {doc.history.map((entry: SealHistoryEntry, i: number) => {
            const es = SEAL_STATES[entry.state];
            const isLast = i === doc.history.length - 1;
            return (
              <div key={i} className="timeline__entry">
                <div className="timeline__track">
                  <div
                    className={`timeline__dot ${isLast ? "timeline__dot--active" : ""}`}
                    style={{
                      background: es.color,
                      borderColor: isLast ? es.color : undefined,
                      boxShadow: isLast ? `0 0 10px ${es.color}66` : undefined,
                    }}
                  />
                  {!isLast && <div className="timeline__line" />}
                </div>
                <div className="timeline__content" style={{ paddingBottom: isLast ? 0 : 18 }}>
                  <div className="timeline__label" style={{ color: es.color }}>{es.label}</div>
                  <div className="timeline__meta">
                    {entry.actor} · {new Date(entry.time).toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function StateMachineTab() {
  const [activeState, setActiveState] = useState<SealState>("DRAFT");
  const activeInfo = SEAL_STATES[activeState];
  const _events = getValidEvents(activeState);
  const targets = getValidTransitions(activeState);

  const positions: Record<SealState, { x: number; y: number }> = {
    DRAFT: { x: 80, y: 50 }, SEALED_INT: { x: 250, y: 50 }, SEALED_EXT: { x: 420, y: 50 },
    COUNTERSIGNED: { x: 420, y: 170 }, BROKEN: { x: 250, y: 170 }, RESEALED: { x: 80, y: 170 },
    INVALIDATED: { x: 250, y: 270 },
  };

  const arrows: Array<{ from: SealState; to: SealState; x1: number; y1: number; x2: number; y2: number }> = [];
  for (const [from, tos] of Object.entries(SEAL_TRANSITIONS)) {
    for (const to of tos) {
      const f = positions[from as SealState];
      const t = positions[to];
      arrows.push({ from: from as SealState, to, x1: f.x, y1: f.y, x2: t.x, y2: t.y });
    }
  }

  return (
    <div className="sm-panel">
      <div className="section-label">Tap a state to see valid transitions · bright arrows = reachable from current</div>

      <div style={{ overflowX: "auto", padding: "8px 0" }}>
        <svg viewBox="0 0 520 320" style={{ width: "100%", maxWidth: 560, height: "auto", minHeight: 200 }}>
          <defs>
            <marker id="arrowhead" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
              <polygon points="0 0, 8 3, 0 6" fill="var(--ws-text-tertiary)" />
            </marker>
          </defs>
          {arrows.map((a, i) => {
            const dx = a.x2 - a.x1; const dy = a.y2 - a.y1;
            const len = Math.sqrt(dx * dx + dy * dy);
            const nx = dx / len; const ny = dy / len;
            const r = 28;
            return (
              <line key={i}
                x1={a.x1 + nx * r} y1={a.y1 + ny * r} x2={a.x2 - nx * r} y2={a.y2 - ny * r}
                stroke="var(--ws-text-tertiary)" strokeWidth={1} markerEnd="url(#arrowhead)"
                opacity={activeState === a.from ? 0.9 : 0.2}
              />
            );
          })}
          {(Object.entries(positions) as [SealState, { x: number; y: number }][]).map(([key, pos]) => {
            const s = SEAL_STATES[key];
            const isActive = activeState === key;
            const isTarget = targets.includes(key);
            return (
              <g key={key} onClick={() => setActiveState(key)} style={{ cursor: "pointer" }}>
                <circle cx={pos.x} cy={pos.y} r={26}
                  fill={isActive ? s.color + "33" : isTarget ? s.color + "15" : "var(--ws-bg-card)"}
                  stroke={s.color} strokeWidth={isActive ? 2.5 : isTarget ? 2 : 0.8}
                  opacity={isActive || isTarget ? 1 : 0.45}
                />
                <text x={pos.x} y={pos.y + 1} textAnchor="middle" dominantBaseline="central"
                  fill={s.color} fontSize={16} fontWeight={700}
                  opacity={isActive || isTarget ? 1 : 0.45}
                >{s.icon}</text>
                <text x={pos.x} y={pos.y + 40} textAnchor="middle"
                  fill="var(--ws-text-secondary)" fontSize={9}
                  fontFamily="'IBM Plex Mono', monospace"
                  opacity={isActive ? 1 : 0.4}
                >{s.label}</text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="card">
        <div className="sm-info">
          <SealBadge state={activeState} size="sm" />
          <div>
            <div style={{ fontSize: 14, fontWeight: 600, color: activeInfo.color }}>{activeInfo.label}</div>
            <div className="sm-info__transitions">
              {isTerminalState(activeState)
                ? "Terminal state — no transitions"
                : `Transitions to → ${targets.map(t => SEAL_STATES[t].label).join(" · ")}`
              }
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="section-label">Transition Rules</div>
        <div className="sm-rules">
          Drafts can only be sealed internally first. Internal seals can be promoted, countersigned, broken, or invalidated.
          Broken seals can be resealed (creating a new version chain entry) or permanently invalidated.
          Invalidated is a terminal state — the artifact is permanently marked as untrustworthy.
          Resealed artifacts re-enter the seal flow but carry their break history.
        </div>
      </div>
    </div>
  );
}

function ThreatModelTab() {
  return (
    <div className="threats">
      <div className="section-label">Attacks this framework addresses</div>
      {THREATS.map((t: ThreatDefinition, i: number) => (
        <div key={i} className="threat-card">
          <div className="threat-card__header">
            <span className="threat-card__icon">⚑</span>
            <span className="threat-card__name">{t.name}</span>
            <span className={`threat-card__severity threat-card__severity--${t.severity}`}>
              {t.severity}
            </span>
          </div>
          <div className="threat-card__mitigation">{t.mitigation}</div>
          <div className="threat-card__fields">
            {t.relevantFields.map((f: string) => (
              <span key={f} className="threat-card__field">{f}</span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function SchemaTab() {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="schema">
      <div className="section-label">Seal envelope data structure — the buildable core</div>

      <button className="schema__toggle" onClick={() => setExpanded(!expanded)}>
        {expanded ? "▾ Hide" : "▸ Show"} Seal Envelope Schema
      </button>

      {expanded && (
        <pre className="schema__pre">{JSON.stringify(SEAL_SCHEMA, null, 2)}</pre>
      )}

      <div className="card schema__info" style={{ marginTop: 20 }}>
        <div className="schema__info-title">Integration Points</div>
        <div className="schema__info-text">
          The seal envelope can be embedded as a JSON-LD sidecar in email headers (extending DKIM),
          as PDF metadata (XMP extension), as HTTP response headers for API payloads,
          or as a detached <code>.seal.json</code> file alongside any document.
          The C2PA standard for content credentials is the closest existing spec —
          this framework extends it with explicit state-machine semantics and human-visibility requirements.
        </div>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <div className="schema__info-title">Prior Art & Standards</div>
        <div className="schema__info-text">
          C2PA — content credentials standard · DKIM/ARC — email authentication ·
          Sigstore — keyless code signing · STIX/TAXII — threat intelligence sharing ·
          W3C Verifiable Credentials — decentralized identity · OpenPubkey — token-to-key binding.
          The wax seal framework differentiates by prioritizing the visibility layer as a first-class concern.
        </div>
      </div>
    </div>
  );
}

function CLITab() {
  const commands = [
    { name: "wax-seal init", desc: "Generate Ed25519 keypair for signing" },
    { name: "wax-seal seal <file>", desc: "Sign a file and create .seal.json envelope" },
    { name: "wax-seal verify <file>", desc: "Verify hash, signature, and envelope structure" },
    { name: "wax-seal inspect <seal>", desc: "Pretty-print a seal envelope" },
    { name: "wax-seal break <seal>", desc: "Transition seal to BROKEN state" },
    { name: "wax-seal reseal <seal>", desc: "Re-sign a broken seal with new version chain" },
  ];

  return (
    <div className="cli-section">
      <div className="section-label">CLI Commands</div>

      <div className="cli-commands">
        {commands.map((cmd) => (
          <div key={cmd.name} className="cli-cmd">
            <div className="cli-cmd__name">{cmd.name}</div>
            <div className="cli-cmd__desc">{cmd.desc}</div>
          </div>
        ))}
      </div>

      <div className="section-label">Example Workflow</div>
      <div className="cli-example">
        <div><span className="cli-example__prompt">$ </span><span className="cli-example__cmd">wax-seal init</span></div>
        <div><span className="cli-example__output">✓ Ed25519 keypair generated</span></div>
        <div style={{ height: 8 }} />
        <div><span className="cli-example__prompt">$ </span><span className="cli-example__cmd">wax-seal seal report.pdf --issuer "J. Chen" --org "Acme"</span></div>
        <div><span className="cli-example__output">✓ Sealed: report.pdf</span></div>
        <div><span className="cli-example__output">ℹ Content hash: a8b174a7...</span></div>
        <div style={{ height: 8 }} />
        <div><span className="cli-example__prompt">$ </span><span className="cli-example__cmd">wax-seal verify report.pdf</span></div>
        <div><span className="cli-example__output">✓ Content hash matches</span></div>
        <div><span className="cli-example__output">✓ Signature valid</span></div>
        <div><span className="cli-example__output">✓ All checks passed ✓</span></div>
        <div style={{ height: 8 }} />
        <div><span className="cli-example__prompt">$ </span><span className="cli-example__cmd">wax-seal break report.pdf.seal.json --reason "Terms modified"</span></div>
        <div><span className="cli-example__output">✓ Seal broken: ⊘ Seal Broken</span></div>
        <div style={{ height: 8 }} />
        <div><span className="cli-example__prompt">$ </span><span className="cli-example__cmd">wax-seal reseal report.pdf.seal.json</span></div>
        <div><span className="cli-example__output">✓ Seal resealed: ◉ Resealed</span></div>
        <div><span className="cli-example__output">ℹ Version chain: 2 seal(s)</span></div>
      </div>
    </div>
  );
}

function PackagesTab() {
  const pkgs = [
    { name: "@wax-seal/types", desc: "TypeScript interfaces & enums for the seal envelope schema", tags: ["typescript", "zero-dep"] },
    { name: "@wax-seal/state-machine", desc: "XState v5 seal lifecycle machine with guards, actions, and utilities", tags: ["xstate", "typescript"] },
    { name: "@wax-seal/security", desc: "Threat model definitions, test vectors, and envelope validators", tags: ["security", "testing"] },
    { name: "@wax-seal/cli", desc: "Ed25519 signing/verification CLI with 6 commands", tags: ["node:crypto", "commander"] },
    { name: "@wax-seal/react", desc: "Component library for seal badge rendering and state visualization", tags: ["react", "css-modules"] },
  ];

  return (
    <div>
      <div className="section-label">Monorepo Packages</div>
      <div className="packages-grid">
        {pkgs.map((pkg) => (
          <div key={pkg.name} className="pkg-card">
            <div className="pkg-card__name">{pkg.name}</div>
            <div className="pkg-card__desc">{pkg.desc}</div>
            <div className="pkg-card__tags">
              {pkg.tags.map((t) => <span key={t} className="pkg-card__tag">{t}</span>)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Main App ─────────────────────────────────────────────────

const TABS = ["Documents", "State Machine", "Threats", "Schema", "CLI", "Packages"];

export default function App() {
  const [tab, setTab] = useState("Documents");

  return (
    <div className="app">
      {/* Hero */}
      <div className="hero">
        <div className="hero__badge">
          <span>◈</span>
          <span>v0.1.0 · Technical Spec</span>
        </div>
        <h1 className="hero__title">Wax Seal Cybersecurity</h1>
        <p className="hero__subtitle">
          A framework for visible, human-legible trust provenance over digital artifacts.
          Combines cryptographic integrity with interpretable seal states.
        </p>
        <div className="hero__stats">
          <div className="hero__stat">
            <div className="hero__stat-value">7</div>
            <div className="hero__stat-label">Seal States</div>
          </div>
          <div className="hero__stat">
            <div className="hero__stat-value">5</div>
            <div className="hero__stat-label">Threat Mitigations</div>
          </div>
          <div className="hero__stat">
            <div className="hero__stat-value">5</div>
            <div className="hero__stat-label">Packages</div>
          </div>
          <div className="hero__stat">
            <div className="hero__stat-value">Ed25519</div>
            <div className="hero__stat-label">Signature Algo</div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="nav">
        {TABS.map((t) => (
          <button
            key={t}
            className={`nav__tab ${tab === t ? "nav__tab--active" : ""}`}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </nav>

      {/* Content */}
      {tab === "Documents" && <DocumentsTab />}
      {tab === "State Machine" && <StateMachineTab />}
      {tab === "Threats" && <ThreatModelTab />}
      {tab === "Schema" && <SchemaTab />}
      {tab === "CLI" && <CLITab />}
      {tab === "Packages" && <PackagesTab />}

      {/* Footer */}
      <div className="footer">
        <span>Wax Seal Cybersecurity Framework · Chinmay Arora</span>
        <span>Built with @wax-seal/* monorepo</span>
      </div>
    </div>
  );
}
