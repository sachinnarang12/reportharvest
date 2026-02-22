/**
 * Browser-compatible encryption using Web Crypto API
 * Mirrors the server-side @reportharvest/crypto API
 */

const ALGORITHM = 'AES-GCM';
const KEY_LENGTH = 256;
const IV_LENGTH = 12;
const SALT_LENGTH = 32;
const PBKDF2_ITERATIONS = 600_000;

function bufToHex(buf: ArrayBuffer | Uint8Array): string {
  const arr = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  return Array.from(arr)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function hexToBuf(hex: string): ArrayBuffer {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = parseInt(hex.substring(i, i + 2), 16);
  }
  return bytes.buffer as ArrayBuffer;
}

export function generateSalt(length: number = SALT_LENGTH): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return bufToHex(bytes);
}

async function deriveKey(password: string, salt: string): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    'PBKDF2',
    false,
    ['deriveKey']
  );

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: hexToBuf(salt),
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: ALGORITHM, length: KEY_LENGTH },
    false,
    ['encrypt', 'decrypt']
  );
}

export interface EncryptedData {
  ciphertext: string;
  iv: string;
  authTag: string;
  salt: string;
}

export async function encrypt(
  plaintext: string,
  password: string,
  salt?: string
): Promise<EncryptedData> {
  const encSalt = salt || generateSalt();
  const key = await deriveKey(password, encSalt);
  const ivBytes = new Uint8Array(IV_LENGTH);
  crypto.getRandomValues(ivBytes);
  const enc = new TextEncoder();

  const encrypted = await crypto.subtle.encrypt(
    { name: ALGORITHM, iv: ivBytes.buffer as ArrayBuffer },
    key,
    enc.encode(plaintext)
  );

  // In Web Crypto, GCM appends the auth tag to the ciphertext
  const encryptedArr = new Uint8Array(encrypted);
  const ciphertext = encryptedArr.slice(0, encryptedArr.length - 16);
  const authTag = encryptedArr.slice(encryptedArr.length - 16);

  return {
    ciphertext: bufToHex(ciphertext.buffer as ArrayBuffer),
    iv: bufToHex(ivBytes.buffer as ArrayBuffer),
    authTag: bufToHex(authTag.buffer as ArrayBuffer),
    salt: encSalt,
  };
}
