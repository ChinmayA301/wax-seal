// wax-seal seal — Sign content and create .seal.json
import { Command } from "commander";
import { basename } from "node:path";
import { IssuerType, PrivilegeLevel, AiInvolvement, TrustTier } from "@wax-seal/types";
import { createEnvelope, writeSealFile } from "../envelope.js";
import { printSuccess, printInfo } from "../output.js";

export const sealCommand = new Command("seal")
  .description("Sign a file and create a .seal.json envelope")
  .argument("<file>", "File to seal")
  .requiredOption("--issuer <name>", "Issuer identity")
  .option("--issuer-type <type>", "Issuer type", "person")
  .option("--org <org>", "Organization", "")
  .option("--role <role>", "Role", "")
  .option("--scope <scope>", "Policy scope", "general")
  .option("--privilege <level>", "Privilege level", "internal")
  .option("--ai <involvement>", "AI involvement", "none")
  .option("--trust <tier>", "Trust tier", "standard")
  .option("--key <path>", "Private key path")
  .option("-o, --output <path>", "Output path for .seal.json")
  .action((file: string, opts) => {
    const outputPath = opts.output || `${file}.seal.json`;
    const doc = createEnvelope({
      filePath: file,
      issuer: opts.issuer,
      issuerType: opts.issuerType as IssuerType,
      org: opts.org,
      role: opts.role,
      policyScope: opts.scope,
      privilege: opts.privilege as PrivilegeLevel,
      aiInvolvement: opts.ai as AiInvolvement,
      trustTier: opts.trust as TrustTier,
      privateKeyPath: opts.key,
    });
    writeSealFile(doc, outputPath);
    printSuccess(`Sealed: ${basename(file)}`);
    printInfo(`Envelope written to: ${outputPath}`);
    printInfo(`Content hash: ${doc.envelope.integrity.content_hash}`);
    printInfo(`Seal ID: ${doc.envelope.seal_id}`);
  });
