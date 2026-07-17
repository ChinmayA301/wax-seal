import { describe, it, expect } from "vitest";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { readSealFile } from "../src/envelope.js";

describe("readSealFile", () => {
  it("throws a clean, actionable error when the seal file is missing", () => {
    const missing = join(tmpdir(), "does-not-exist-12345.seal.json");
    expect(() => readSealFile(missing)).toThrowError(/Seal envelope not found/);
    // Must not leak a raw Node ENOENT stack to the user.
    expect(() => readSealFile(missing)).not.toThrowError(/ENOENT/);
  });

  it("throws a clean error when the seal file is not valid JSON", () => {
    const dir = mkdtempSync(join(tmpdir(), "wax-seal-test-"));
    const bad = join(dir, "broken.seal.json");
    writeFileSync(bad, "{ not json", "utf-8");
    expect(() => readSealFile(bad)).toThrowError(/not valid JSON/);
  });
});
