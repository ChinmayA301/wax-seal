#!/usr/bin/env node
// ============================================================
// WAX SEAL CLI — Entry Point
// ============================================================

import { Command } from "commander";
import { printError } from "./output.js";
import { initCommand } from "./commands/init.js";
import { sealCommand } from "./commands/seal.js";
import { verifyCommand } from "./commands/verify.js";
import { inspectCommand } from "./commands/inspect.js";
import { breakCommand } from "./commands/break.js";
import { resealCommand } from "./commands/reseal.js";

const program = new Command();

program
  .name("wax-seal")
  .version("0.1.0")
  .description("Wax Seal Cybersecurity — CLI for signing, verifying, and managing seal envelopes");

program.addCommand(initCommand);
program.addCommand(sealCommand);
program.addCommand(verifyCommand);
program.addCommand(inspectCommand);
program.addCommand(breakCommand);
program.addCommand(resealCommand);

try {
  program.parse();
} catch (err) {
  printError((err as Error).message);
  process.exitCode = 1;
}
