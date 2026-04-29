// wax-seal inspect — Pretty-print a seal envelope
import { Command } from "commander";
import { readSealFile } from "../envelope.js";
import { printSealDocument } from "../output.js";

export const inspectCommand = new Command("inspect")
  .description("Pretty-print a .seal.json envelope")
  .argument("<seal>", "Path to .seal.json file")
  .option("--json", "Output raw JSON instead of formatted display")
  .action((sealPath: string, opts: { json?: boolean }) => {
    const doc = readSealFile(sealPath);
    if (opts.json) {
      console.log(JSON.stringify(doc, null, 2));
    } else {
      printSealDocument(doc);
    }
  });
