// ============================================================
// WAX SEAL CLI — TERMINAL OUTPUT FORMATTING
// Pretty-print seal data with colors and structure
// ============================================================

import chalk, { type ChalkInstance } from "chalk";
import { SEAL_STATES } from "@wax-seal/types";
import type { SealDocument, SealState } from "@wax-seal/types";

/**
 * Get a chalk color function for a seal state.
 */
function stateColor(state: SealState): ChalkInstance {
  const colors: Record<string, ChalkInstance> = {
    DRAFT: chalk.gray,
    SEALED_INT: chalk.blue,
    SEALED_EXT: chalk.green,
    COUNTERSIGNED: chalk.magenta,
    BROKEN: chalk.red,
    INVALIDATED: chalk.redBright,
    RESEALED: chalk.yellow,
  };
  return colors[state] || chalk.white;
}

/**
 * Format a seal state badge for terminal display.
 */
export function formatStateBadge(state: SealState): string {
  const info = SEAL_STATES[state];
  const color = stateColor(state);
  return color(`${info.icon} ${info.label}`);
}

/**
 * Pretty-print a seal document to the terminal.
 */
export function printSealDocument(doc: SealDocument): void {
  const env = doc.envelope;
  const state = env.visibility.seal_state as SealState;
  const color = stateColor(state);

  console.log();
  console.log(chalk.dim("─".repeat(60)));
  console.log(chalk.bold("  WAX SEAL ENVELOPE"));
  console.log(chalk.dim("─".repeat(60)));
  console.log();

  // State badge
  console.log(`  ${chalk.dim("State")}      ${formatStateBadge(state)}`);
  console.log(`  ${chalk.dim("Seal ID")}    ${chalk.dim(env.seal_id)}`);
  console.log(`  ${chalk.dim("Version")}    ${doc.version}`);
  console.log();

  // Identity
  console.log(chalk.dim("  ┌─ Identity"));
  console.log(`  │  ${chalk.dim("Issuer")}     ${env.identity.issuer}`);
  console.log(`  │  ${chalk.dim("Type")}       ${env.identity.issuer_type}`);
  console.log(`  │  ${chalk.dim("Org")}        ${env.identity.org}`);
  console.log(`  │  ${chalk.dim("Role")}       ${env.identity.role}`);
  console.log(chalk.dim("  │"));

  // Integrity
  console.log(chalk.dim("  ├─ Integrity"));
  console.log(`  │  ${chalk.dim("Hash")}       ${env.integrity.content_hash.substring(0, 16)}…`);
  console.log(`  │  ${chalk.dim("Algorithm")}  ${env.integrity.algorithm}`);
  console.log(`  │  ${chalk.dim("Signature")}  ${env.integrity.signature.substring(0, 24)}…`);
  if (env.integrity.prev_seal_id) {
    console.log(`  │  ${chalk.dim("Prev Seal")}  ${env.integrity.prev_seal_id}`);
  }
  console.log(`  │  ${chalk.dim("Chain")}      ${env.integrity.version_chain.length} seal(s)`);
  console.log(chalk.dim("  │"));

  // Authority
  console.log(chalk.dim("  ├─ Authority"));
  console.log(`  │  ${chalk.dim("Scope")}      ${env.authority.policy_scope}`);
  console.log(`  │  ${chalk.dim("Privilege")}  ${env.authority.privilege_level}`);
  console.log(`  │  ${chalk.dim("Cosigners")}  ${env.authority.countersigners.length}`);
  if (env.authority.expires_at) {
    console.log(`  │  ${chalk.dim("Expires")}    ${env.authority.expires_at}`);
  }
  console.log(chalk.dim("  │"));

  // Visibility
  console.log(chalk.dim("  ├─ Visibility"));
  console.log(`  │  ${chalk.dim("AI")}         ${env.visibility.ai_involvement}`);
  console.log(`  │  ${chalk.dim("Trust")}      ${color(env.visibility.trust_tier)}`);
  console.log(`  │  ${chalk.dim("Insignia")}   ${env.visibility.display_insignia}`);
  console.log(chalk.dim("  │"));

  // Meta
  console.log(chalk.dim("  └─ Timestamps"));
  console.log(`     ${chalk.dim("Created")}    ${env.meta.created_at}`);
  if (env.meta.sealed_at) console.log(`     ${chalk.dim("Sealed")}     ${env.meta.sealed_at}`);
  if (env.meta.broken_at) console.log(`     ${chalk.dim("Broken")}     ${chalk.red(env.meta.broken_at)}`);
  if (env.meta.resealed_at) console.log(`     ${chalk.dim("Resealed")}   ${chalk.yellow(env.meta.resealed_at)}`);

  console.log();
  console.log(chalk.dim("─".repeat(60)));
  console.log();
}

/**
 * Print a success message.
 */
export function printSuccess(msg: string): void {
  console.log(chalk.green("✓") + " " + msg);
}

/**
 * Print an error message.
 */
export function printError(msg: string): void {
  console.error(chalk.red("✕") + " " + msg);
}

/**
 * Print a warning message.
 */
export function printWarning(msg: string): void {
  console.log(chalk.yellow("⚠") + " " + msg);
}

/**
 * Print an info message.
 */
export function printInfo(msg: string): void {
  console.log(chalk.blue("ℹ") + " " + msg);
}
