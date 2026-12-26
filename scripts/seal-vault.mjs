#!/usr/bin/env node
/**
 * Encrypts .local/vault-seed.json into an AES-256-GCM VITE_VAULT_BLOB string
 * compatible with src/lib/vaultCrypto.ts, and writes it to .env.production.local
 * (gitignored) so production builds embed only opaque ciphertext.
 *
 * Usage:
 *   node scripts/seal-vault.mjs <passphrase>
 */

import { pbkdf2Sync, randomBytes, createCipheriv } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const passphrase = process.argv[2] || "";
if (passphrase.length < 6) {
  console.error("Usage: node scripts/seal-vault.mjs <passphrase (min 6 chars)>");
  process.exit(1);
}

const seedPath = resolve(".local/vault-seed.json");
if (!existsSync(seedPath)) {
  console.error(`Missing ${seedPath}`);
  process.exit(1);
}

const entries = JSON.parse(readFileSync(seedPath, "utf8"));
const iterations = 200_000;
const salt = randomBytes(16);
const iv = randomBytes(12);
const key = pbkdf2Sync(passphrase, salt, iterations, 32, "sha256");

const cipher = createCipheriv("aes-256-gcm", key, iv);
const plaintext = Buffer.from(JSON.stringify(entries), "utf8");
const encrypted = Buffer.concat([cipher.update(plaintext), cipher.final()]);
const tag = cipher.getAuthTag();
// Web Crypto AES-GCM expects ciphertext || 16-byte authTag
const combined = Buffer.concat([encrypted, tag]);

const payload = {
  v: 1,
  iter: iterations,
  salt: salt.toString("base64"),
  iv: iv.toString("base64"),
  ct: combined.toString("base64"),
};
const blob = Buffer.from(JSON.stringify(payload), "utf8").toString("base64");

const outPath = resolve(".env.production.local");
let existing = existsSync(outPath) ? readFileSync(outPath, "utf8") : "";
const lines = existing
  .split(/\r?\n/)
  .filter((line) => line.trim() && !line.startsWith("VITE_VAULT_BLOB="));
lines.push(`VITE_VAULT_BLOB=${blob}`);
writeFileSync(outPath, `${lines.join("\n")}\n`, "utf8");

console.log(`Sealed ${entries.length} entries into ${outPath} (AES-256-GCM, ${iterations} PBKDF2 iterations).`);
