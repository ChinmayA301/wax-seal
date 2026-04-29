// wax-seal reseal — Re-sign a broken seal
import { Command } from "commander";
import { readSealFile, writeSealFile, resealEnvelope } from "../envelope.js";
import { printSuccess, printInfo, printWarning, formatStateBadge } from "../output.js";
import type { SealState } from "@wax-seal/types";

export const resealCommand = new Command("reseal")
  .description("Re-sign a broken seal, creating a new version chain entry")
  .argument("<seal>", "Path to .seal.json file")
  .option("--actor <name>", "Actor identity", "unknown")
  .option("--key <path>", "Private key path")
  .action((sealPath: string, opts: { actor: string; key?: string }) => {
    const doc = readSealFile(sealPath);
    const currentState = doc.envelope.visibility.seal_state as SealState;

    if (currentState !== "BROKEN") {
      printWarning(`Cannot reseal from ${formatStateBadge(currentState)} — seal must be BROKEN first`);
      return;
    }

    const resealed = resealEnvelope(doc, opts.actor, opts.key);
    writeSealFile(resealed, sealPath);
    printSuccess(`Seal resealed: ${formatStateBadge("RESEALED" as SealState)}`);
    printInfo(`New Seal ID: ${resealed.envelope.seal_id}`);
    printInfo(`Version chain: ${resealed.envelope.integrity.version_chain.length} seal(s)`);
    printInfo(`Updated: ${sealPath}`);
  });
