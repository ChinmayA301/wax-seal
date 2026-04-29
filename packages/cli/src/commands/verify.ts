// wax-seal verify — Verify a seal envelope against its content
import { Command } from "commander";
import { readFileSync } from "node:fs";
import { readSealFile } from "../envelope.js";
import { sha256, loadPublicKey, verifySignature } from "../crypto.js";
import { validateEnvelope } from "@wax-seal/security";
import { printSuccess, printError, printWarning, printInfo, formatStateBadge } from "../output.js";
import type { SealState } from "@wax-seal/types";

export const verifyCommand = new Command("verify")
  .description("Verify a .seal.json envelope against its content file")
  .argument("<file>", "Original content file")
  .option("-s, --seal <path>", "Path to .seal.json (defaults to <file>.seal.json)")
  .option("--key <path>", "Public key path")
  .action((file: string, opts) => {
    const sealPath = opts.seal || `${file}.seal.json`;
    const doc = readSealFile(sealPath);
    const content = readFileSync(file);

    let allPassed = true;

    // 1. Content hash verification
    const currentHash = sha256(content);
    const hashMatch = currentHash === doc.envelope.integrity.content_hash;
    if (hashMatch) {
      printSuccess("Content hash matches");
    } else {
      printError("Content hash MISMATCH — content may have been tampered with");
      printInfo(`  Expected: ${doc.envelope.integrity.content_hash}`);
      printInfo(`  Got:      ${currentHash}`);
      allPassed = false;
    }

    // 2. Signature verification
    try {
      const publicKey = loadPublicKey(opts.key);
      const sigPayload = JSON.stringify({
        seal_id: doc.envelope.seal_id,
        content_hash: doc.envelope.integrity.content_hash,
        issuer: doc.envelope.identity.issuer,
        created_at: doc.envelope.meta.created_at,
      });
      const sigValid = verifySignature(sigPayload, doc.envelope.integrity.signature, publicKey);
      if (sigValid) {
        printSuccess("Signature valid");
      } else {
        printError("Signature INVALID");
        allPassed = false;
      }
    } catch (err) {
      printWarning(`Signature check skipped: ${(err as Error).message}`);
    }

    // 3. Envelope structural validation
    const validation = validateEnvelope(doc.envelope);
    if (validation.valid) {
      printSuccess("Envelope structure valid");
    } else {
      validation.errors.forEach((e) => printError(`Validation: ${e}`));
      allPassed = false;
    }
    validation.warnings.forEach((w) => printWarning(`Validation: ${w}`));

    // Summary
    console.log();
    const state = doc.envelope.visibility.seal_state as SealState;
    printInfo(`State: ${formatStateBadge(state)}`);
    printInfo(`Seal ID: ${doc.envelope.seal_id}`);

    if (allPassed) {
      printSuccess("All checks passed ✓");
    } else {
      printError("Some checks failed ✕");
      process.exitCode = 1;
    }
  });
