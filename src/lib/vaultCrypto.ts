/**
 * Client-side AES-256-GCM + PBKDF2-SHA256 vault for the private quick launcher.
 * Plaintext URLs/IPs/ports never live in the public JS bundle; only opaque
 * authenticated ciphertext is stored or optionally injected via VITE_VAULT_BLOB.
 */

export interface VaultEntry {
  id: string;
  name: string;
  url: string;
  group: string;
  note?: string;
  tags?: string[];
}

export interface EncryptedVaultBlob {
  v: 1;
  iter: number;
  salt: string;
  iv: string;
  ct: string;
}

const DEFAULT_ITERATIONS = 200_000;

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]!);
  }
  return btoa(binary);
}

function fromBase64(base64: string): Uint8Array {
  const binary = atob(base64.trim());
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function deriveKey(passphrase: string, salt: Uint8Array, iterations: number): Promise<CryptoKey> {
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(passphrase),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: salt as BufferSource,
      iterations,
      hash: "SHA-256",
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

export function isSafeHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function normalizeEntries(input: unknown): VaultEntry[] {
  if (!Array.isArray(input)) return [];
  const out: VaultEntry[] = [];
  for (const item of input) {
    if (!item || typeof item !== "object") continue;
    const raw = item as Record<string, unknown>;
    const name = typeof raw.name === "string" ? raw.name.trim() : "";
    const url = typeof raw.url === "string" ? raw.url.trim() : "";
    if (!name || !isSafeHttpUrl(url)) continue;
    const id = typeof raw.id === "string" && raw.id.trim() ? raw.id.trim() : crypto.randomUUID();
    const group = typeof raw.group === "string" && raw.group.trim() ? raw.group.trim() : "其他";
    const note = typeof raw.note === "string" ? raw.note.trim() : "";
    const tags = Array.isArray(raw.tags)
      ? raw.tags.filter((t): t is string => typeof t === "string" && t.trim().length > 0).map((t) => t.trim())
      : [];
    out.push({ id, name, url, group, note, tags });
  }
  return out;
}

export async function encryptVault(entries: VaultEntry[], passphrase: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(passphrase, salt, DEFAULT_ITERATIONS);
  const plaintext = new TextEncoder().encode(JSON.stringify(normalizeEntries(entries)));
  const ciphertext = new Uint8Array(
    await crypto.subtle.encrypt({ name: "AES-GCM", iv: iv as BufferSource }, key, plaintext),
  );
  const payload: EncryptedVaultBlob = {
    v: 1,
    iter: DEFAULT_ITERATIONS,
    salt: toBase64(salt),
    iv: toBase64(iv),
    ct: toBase64(ciphertext),
  };
  return btoa(JSON.stringify(payload));
}

export async function decryptVault(encodedBlob: string, passphrase: string): Promise<VaultEntry[]> {
  let payload: EncryptedVaultBlob;
  try {
    const trimmed = encodedBlob.trim().replace(/^VITE_VAULT_BLOB=/, "").replace(/^["']|["']$/g, "");
    payload = JSON.parse(atob(trimmed)) as EncryptedVaultBlob;
  } catch {
    throw new Error("加密数据格式无效");
  }
  if (!payload || payload.v !== 1 || !payload.salt || !payload.iv || !payload.ct) {
    throw new Error("不支持的保险箱版本");
  }
  const iterations =
    typeof payload.iter === "number" && payload.iter >= 100_000 && payload.iter <= 1_000_000
      ? payload.iter
      : DEFAULT_ITERATIONS;
  const key = await deriveKey(passphrase, fromBase64(payload.salt), iterations);
  try {
    const decrypted = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: fromBase64(payload.iv) as BufferSource },
      key,
      fromBase64(payload.ct) as BufferSource,
    );
    const parsed = JSON.parse(new TextDecoder().decode(decrypted));
    return normalizeEntries(parsed);
  } catch {
    throw new Error("口令不正确或数据已损坏");
  }
}

export function isValidBlobFormat(raw: string): boolean {
  try {
    const trimmed = raw.trim().replace(/^VITE_VAULT_BLOB=/, "").replace(/^["']|["']$/g, "");
    const parsed = JSON.parse(atob(trimmed)) as Partial<EncryptedVaultBlob>;
    return parsed.v === 1 && typeof parsed.salt === "string" && typeof parsed.iv === "string" && typeof parsed.ct === "string";
  } catch {
    return false;
  }
}
