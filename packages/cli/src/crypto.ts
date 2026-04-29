// ============================================================
// WAX SEAL CLI — CRYPTOGRAPHIC OPERATIONS
// Ed25519 signing/verification using node:crypto
// Supports file-based, env var, and hardware key references
// ============================================================

import {
  generateKeyPairSync,
  sign,
  verify,
  createHash,
  KeyObject,
  createPublicKey,
  createPrivateKey,
} from "node:crypto";
import { readFileSync, writeFileSync, mkdirSync, existsSync, chmodSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";

/** Key storage configuration */
export interface KeyConfig {
  /** Path to the private key file */
  privateKeyPath: string;
  /** Path to the public key file */
  publicKeyPath: string;
}

/** Default key directory */
const DEFAULT_KEY_DIR = join(homedir(), ".wax-seal", "keys");

/**
 * Get the key directory, respecting WAX_SEAL_KEY_DIR env var.
 */
export function getKeyDir(): string {
  return process.env["WAX_SEAL_KEY_DIR"] || DEFAULT_KEY_DIR;
}

/**
 * Get key file paths.
 */
export function getKeyPaths(): KeyConfig {
  const dir = getKeyDir();
  return {
    privateKeyPath: process.env["WAX_SEAL_PRIVATE_KEY"] || join(dir, "private.pem"),
    publicKeyPath: process.env["WAX_SEAL_PUBLIC_KEY"] || join(dir, "public.pem"),
  };
}

/**
 * Generate a new Ed25519 keypair and save to disk.
 */
export function generateKeys(keyDir?: string): KeyConfig {
  const dir = keyDir || getKeyDir();

  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }

  const { publicKey, privateKey } = generateKeyPairSync("ed25519");

  const privatePem = privateKey.export({ type: "pkcs8", format: "pem" }) as string;
  const publicPem = publicKey.export({ type: "spki", format: "pem" }) as string;

  const config: KeyConfig = {
    privateKeyPath: join(dir, "private.pem"),
    publicKeyPath: join(dir, "public.pem"),
  };

  writeFileSync(config.privateKeyPath, privatePem, "utf-8");
  chmodSync(config.privateKeyPath, 0o600); // Owner read/write only

  writeFileSync(config.publicKeyPath, publicPem, "utf-8");
  chmodSync(config.publicKeyPath, 0o644); // Owner read/write, others read

  return config;
}

/**
 * Load a private key from file or environment variable.
 */
export function loadPrivateKey(path?: string): KeyObject {
  // Check env var first
  const envKey = process.env["WAX_SEAL_PRIVATE_KEY_PEM"];
  if (envKey) {
    return createPrivateKey(envKey);
  }

  // Check hardware key reference
  const hwRef = process.env["WAX_SEAL_HARDWARE_KEY"];
  if (hwRef) {
    throw new Error(
      `Hardware key reference detected (${hwRef}). ` +
      `Hardware key support requires a PKCS#11 provider. ` +
      `Set WAX_SEAL_PKCS11_MODULE to your provider library path.`
    );
  }

  const keyPath = path || getKeyPaths().privateKeyPath;
  if (!existsSync(keyPath)) {
    throw new Error(
      `Private key not found at ${keyPath}. Run 'wax-seal init' to generate keys, ` +
      `or set WAX_SEAL_PRIVATE_KEY_PEM environment variable.`
    );
  }

  const pem = readFileSync(keyPath, "utf-8");
  return createPrivateKey(pem);
}

/**
 * Load a public key from file or environment variable.
 */
export function loadPublicKey(path?: string): KeyObject {
  const envKey = process.env["WAX_SEAL_PUBLIC_KEY_PEM"];
  if (envKey) {
    return createPublicKey(envKey);
  }

  const keyPath = path || getKeyPaths().publicKeyPath;
  if (!existsSync(keyPath)) {
    throw new Error(
      `Public key not found at ${keyPath}. ` +
      `Set WAX_SEAL_PUBLIC_KEY_PEM environment variable or provide a path.`
    );
  }

  const pem = readFileSync(keyPath, "utf-8");
  return createPublicKey(pem);
}

/**
 * Compute SHA-256 hash of a buffer or string.
 */
export function sha256(data: Buffer | string): string {
  return createHash("sha256").update(data).digest("hex");
}

/**
 * Sign data with Ed25519 private key.
 * Returns base64-encoded signature.
 */
export function signData(data: Buffer | string, privateKey: KeyObject): string {
  const buffer = typeof data === "string" ? Buffer.from(data, "utf-8") : data;
  const signature = sign(null, buffer, privateKey);
  return signature.toString("base64");
}

/**
 * Verify an Ed25519 signature.
 */
export function verifySignature(
  data: Buffer | string,
  signatureBase64: string,
  publicKey: KeyObject
): boolean {
  const buffer = typeof data === "string" ? Buffer.from(data, "utf-8") : data;
  const signature = Buffer.from(signatureBase64, "base64");
  return verify(null, buffer, publicKey, signature);
}
