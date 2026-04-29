// wax-seal init — Generate Ed25519 keypair
import { Command } from "commander";
import { generateKeys, getKeyDir } from "../crypto.js";
import { printSuccess, printInfo } from "../output.js";

export const initCommand = new Command("init")
  .description("Generate a new Ed25519 keypair for signing seals")
  .option("-d, --dir <path>", "Key directory", getKeyDir())
  .action((opts: { dir: string }) => {
    const config = generateKeys(opts.dir);
    printSuccess("Ed25519 keypair generated");
    printInfo(`Private key: ${config.privateKeyPath}`);
    printInfo(`Public key:  ${config.publicKeyPath}`);
    printInfo("Set WAX_SEAL_PRIVATE_KEY_PEM or WAX_SEAL_PUBLIC_KEY_PEM env vars as alternative");
  });
