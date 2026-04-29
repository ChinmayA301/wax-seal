// wax-seal break — Transition a seal to BROKEN state
import { Command } from "commander";
import { readSealFile, writeSealFile, breakSeal } from "../envelope.js";
import { printSuccess, printInfo, printWarning, formatStateBadge } from "../output.js";
import type { SealState } from "@wax-seal/types";

export const breakCommand = new Command("break")
  .description("Transition a seal to BROKEN state")
  .argument("<seal>", "Path to .seal.json file")
  .requiredOption("--reason <reason>", "Reason for breaking the seal")
  .option("--actor <name>", "Actor identity", "unknown")
  .action((sealPath: string, opts: { reason: string; actor: string }) => {
    const doc = readSealFile(sealPath);
    const currentState = doc.envelope.visibility.seal_state as SealState;

    if (currentState === "BROKEN") {
      printWarning("Seal is already in BROKEN state");
      return;
    }
    if (currentState === "INVALIDATED") {
      printWarning("Cannot break an INVALIDATED seal (terminal state)");
      return;
    }
    if (currentState === "DRAFT") {
      printWarning("Cannot break a DRAFT (it was never sealed)");
      return;
    }

    const broken = breakSeal(doc, opts.reason, opts.actor);
    writeSealFile(broken, sealPath);
    printSuccess(`Seal broken: ${formatStateBadge("BROKEN" as SealState)}`);
    printInfo(`Reason: ${opts.reason}`);
    printInfo(`Updated: ${sealPath}`);
  });
