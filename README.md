<div align="center">

# ◈ Wax Seal Cybersecurity

**A framework for visible, human-legible trust provenance over digital artifacts.**

Combines cryptographic integrity with interpretable seal states.

**Project essay:** [Wax Seal Cybersecurity: Designing Trust, Provenance, and Tamper Evidence](https://app.chinmayarora.com/blog/wax-seal-cybersecurity/)

[![CI](https://github.com/ChinmayA301/wax-seal/actions/workflows/ci.yml/badge.svg)](https://github.com/ChinmayA301/wax-seal/actions/workflows/ci.yml)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5+-3178c6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![XState](https://img.shields.io/badge/XState-v5-2c3e50?style=flat-square)](https://xstate.js.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](./LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-22+-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)

</div>

---

## What Is This?

Wax Seal is a cybersecurity framework that makes **digital trust visible**. Think of it like a physical wax seal on a letter — but for any digital artifact (documents, API responses, emails, code commits).

Every sealed artifact carries a cryptographically-signed **seal envelope** that tracks:
- **Who** created and signed it (identity + countersigners)
- **How** it was created (device, software, AI involvement)
- **Whether** it's been tampered with (content hash + signature verification)
- **What** lifecycle state it's in (draft → sealed → countersigned → broken → resealed)

When a seal is broken, **everyone downstream sees it immediately**.

### Demo Screenshots

<p align="center">
  <img src="./docs/assets/demo-documents.png" alt="Documents Dashboard" width="400" />
  <img src="./docs/assets/demo-state-machine.png" alt="State Machine Explorer" width="400" />
</p>
<p align="center">
  <img src="./docs/assets/demo-threats.png" alt="Threats Mitigation" width="400" />
  <img src="./docs/assets/demo-cli.png" alt="CLI Integration" width="400" />
</p>

---

## Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                        @wax-seal/types                          │
│                TypeScript interfaces & enums                     │
├──────────────────┬──────────────────┬───────────────────────────┤
│                  │                  │                           │
▼                  ▼                  ▼                           │
@wax-seal/         @wax-seal/        @wax-seal/                  │
state-machine      security          react                       │
│                  │                  │                           │
├──────────────────┤                  │                           │
▼                  ▼                  │                           │
        @wax-seal/cli                 │                           │
                                      │                           │
                                   demo/                          │
└──────────────────────────────────────────────────────────────────┘
```

## Packages

| Package | Description |
|---------|-------------|
| [`@wax-seal/types`](./packages/types) | TypeScript interfaces, enums, and type-safe state/transition constants |
| [`@wax-seal/state-machine`](./packages/state-machine) | XState v5 seal lifecycle machine with guards, actions, and utilities |
| [`@wax-seal/security`](./packages/security) | Threat model definitions, test vectors, and envelope validators |
| [`@wax-seal/cli`](./packages/cli) | Ed25519 signing/verification CLI tool |
| [`@wax-seal/react`](./packages/react) | React component library for seal badge rendering |
| [`demo/`](./demo) | Interactive showcase application |

## Seal States

```
   DRAFT ──→ SEALED_INT ──→ SEALED_EXT ──→ COUNTERSIGNED
      ○           ◉              ◈               ◎
                  │              │                │
                  ├──────────────┴────────────────┤
                  ▼                               ▼
               BROKEN ──→ RESEALED            INVALIDATED
                 ⊘            ◉                    ✕
                              │               (terminal)
                              └──→ SEALED_INT / SEALED_EXT
```

## Quick Start

```bash
# Clone and install
git clone https://github.com/ChinmayA301/wax-seal.git
cd wax-seal
npm install

# Build all packages
npm run build

# Run tests (33 tests across state-machine, security, and CLI)
npm test

# Launch the interactive demo
cd demo && npm run dev
```

## CLI Usage

```bash
# Generate an Ed25519 keypair
wax-seal init

# Seal a document
wax-seal seal report.pdf --issuer "J. Chen" --org "Acme Corp" --trust critical

# Verify the seal (hash + signature + structure)
wax-seal verify report.pdf
# ✓ Content hash matches
# ✓ Signature valid
# ✓ All checks passed ✓

# Inspect the seal envelope
wax-seal inspect report.pdf.seal.json

# Break a seal (tampering detected)
wax-seal break report.pdf.seal.json --reason "Terms modified by vendor"

# Re-seal with a new version chain entry
wax-seal reseal report.pdf.seal.json
```

### Key Storage Options

| Method | Configuration |
|--------|---------------|
| **File** (default) | Keys stored in `~/.wax-seal/keys/` |
| **Environment** | `WAX_SEAL_PRIVATE_KEY_PEM`, `WAX_SEAL_PUBLIC_KEY_PEM` |
| **Custom path** | `--key <path>` flag or `WAX_SEAL_PRIVATE_KEY` env var |
| **Hardware** | `WAX_SEAL_HARDWARE_KEY` (PKCS#11 reference) |

## Threat Model

The framework addresses 5 core threat vectors:

| Threat | Severity | Mitigation |
|--------|----------|------------|
| **Phishing impersonation** | 🔴 Critical | Visible identity layers make unsigned messages conspicuously bare |
| **Silent document tampering** | 🔴 Critical | Seal-break event is logged and visually surfaced to all recipients |
| **AI content laundering** | 🟠 High | AI involvement field tracks provenance through the chain |
| **Approval forgery** | 🔴 Critical | Counter-signature chain with cryptographic binding |
| **Export decay** | 🟠 High | Seal envelope travels with content as portable JSON sidecar |

See the full [threat model documentation](./packages/security/docs/threat-model.md).

## React Components

```tsx
import { SealBadge, StateMachineView, useSealMachine } from '@wax-seal/react';

function MyApp() {
  const { state, send, availableEvents } = useSealMachine({ actor: "J. Chen" });

  return (
    <div>
      <SealBadge state={state} size="lg" pulse={state === "BROKEN"} />
      <StateMachineView activeState={state} onSelectState={() => {}} />
    </div>
  );
}
```

### Available Components

| Component | Description |
|-----------|-------------|
| `SealBadge` | Circular seal state indicator with pulse animation |
| `StateMachineView` | Interactive SVG state transition diagram |
| `DocumentCard` | Document preview card with metadata tags |
| `HistoryTimeline` | Vertical chain-of-custody timeline |
| `SchemaViewer` | Collapsible JSON schema viewer |
| `ThreatModelView` | Threat cards with severity indicators |
| `useSealMachine` | React hook for managing seal state |

## Prior Art & Standards

| Standard | Relationship |
|----------|-------------|
| [C2PA](https://c2pa.org/) | Content credentials — Wax Seal extends with state-machine semantics |
| [DKIM/ARC](https://datatracker.ietf.org/doc/html/rfc6376) | Email authentication — similar chain-of-custody model |
| [Sigstore](https://sigstore.dev/) | Keyless code signing — complementary supply chain approach |
| [W3C Verifiable Credentials](https://www.w3.org/TR/vc-data-model/) | Decentralized identity — aligned assertion model |

## Development

```bash
# Type-check all packages
npm run typecheck

# Run tests in watch mode
npm run test:watch

# Clean all build artifacts
npm run clean
```

## License

MIT © [Chinmay Arora](https://github.com/ChinmayA301)
