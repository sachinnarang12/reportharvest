import { createHash, pbkdf2Sync, randomBytes, createCipheriv, createDecipheriv } from 'crypto';

/**
 * Encryption algorithm used throughout the application
 */
const ALGORITHM = 'aes-256-gcm';

/**
 * PBKDF2 iteration count (OWASP recommended minimum for 2024)
 */
const PBKDF2_ITERATIONS = 600_000;

/**
 * Key length in bytes for AES-256
 */
const KEY_LENGTH = 32;

/**
 * Authentication tag length in bytes for GCM mode
 */
const AUTH_TAG_LENGTH = 16;

/**
 * IV (Initialization Vector) length in bytes for GCM mode
 */
const IV_LENGTH = 12;

/**
 * Derives an encryption key from a password and salt using PBKDF2
 *
 * @param password - User's password
 * @param salt - Unique salt (should be at least 16 bytes)
 * @returns Derived key as a Buffer
 *
 * @security CRITICAL - Uses PBKDF2 with 600k iterations per OWASP recommendations
 */
export function deriveKey(password: string, salt: string): Buffer {
  if (!password || password.length === 0) {
    throw new Error('Password cannot be empty');
  }

  if (!salt || salt.length === 0) {
    throw new Error('Salt cannot be empty');
  }

  return pbkdf2Sync(
    password,
    salt,
    PBKDF2_ITERATIONS,
    KEY_LENGTH,
    'sha256'
  );
}

/**
 * Generates a cryptographically secure random salt
 *
 * @param length - Salt length in bytes (default: 32)
 * @returns Hex-encoded salt string
 */
export function generateSalt(length: number = 32): string {
  if (length < 16) {
    throw new Error('Salt must be at least 16 bytes');
  }

  return randomBytes(length).toString('hex');
}

/**
 * Encrypted data structure
 */
export interface EncryptedData {
  /** Encrypted ciphertext (hex-encoded) */
  ciphertext: string;
  /** Initialization vector (hex-encoded) */
  iv: string;
  /** Authentication tag for GCM mode (hex-encoded) */
  authTag: string;
  /** Salt used for key derivation (hex-encoded) */
  salt: string;
}

/**
 * Encrypts plaintext using AES-256-GCM with a derived key
 *
 * @param plaintext - Data to encrypt
 * @param password - User's password
 * @param salt - Unique salt for this encryption (if not provided, generates new one)
 * @returns Encrypted data with IV, auth tag, and salt
 *
 * @security CRITICAL - Uses AES-256-GCM for authenticated encryption
 */
export function encrypt(
  plaintext: string,
  password: string,
  salt?: string
): EncryptedData {
  if (!plaintext) {
    throw new Error('Plaintext cannot be empty');
  }

  // Generate salt if not provided
  const encryptionSalt = salt || generateSalt();

  // Derive key from password
  const key = deriveKey(password, encryptionSalt);

  // Generate random IV
  const iv = randomBytes(IV_LENGTH);

  // Create cipher
  const cipher = createCipheriv(ALGORITHM, key, iv);

  // Encrypt
  let ciphertext = cipher.update(plaintext, 'utf8', 'hex');
  ciphertext += cipher.final('hex');

  // Get authentication tag
  const authTag = cipher.getAuthTag();

  return {
    ciphertext,
    iv: iv.toString('hex'),
    authTag: authTag.toString('hex'),
    salt: encryptionSalt
  };
}

/**
 * Decrypts ciphertext using AES-256-GCM with a derived key
 *
 * @param encryptedData - Encrypted data structure
 * @param password - User's password
 * @returns Decrypted plaintext
 *
 * @throws Error if authentication fails (data tampered) or password is incorrect
 *
 * @security CRITICAL - Verifies authentication tag before returning plaintext
 */
export function decrypt(
  encryptedData: EncryptedData,
  password: string
): string {
  if (!encryptedData.ciphertext) {
    throw new Error('Ciphertext cannot be empty');
  }

  if (!encryptedData.iv) {
    throw new Error('IV cannot be empty');
  }

  if (!encryptedData.authTag) {
    throw new Error('Auth tag cannot be empty');
  }

  if (!encryptedData.salt) {
    throw new Error('Salt cannot be empty');
  }

  // Derive key from password
  const key = deriveKey(password, encryptedData.salt);

  // Convert hex strings to buffers
  const iv = Buffer.from(encryptedData.iv, 'hex');
  const authTag = Buffer.from(encryptedData.authTag, 'hex');

  // Create decipher
  const decipher = createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(authTag);

  try {
    // Decrypt
    let plaintext = decipher.update(encryptedData.ciphertext, 'hex', 'utf8');
    plaintext += decipher.final('utf8');

    return plaintext;
  } catch (error) {
    // Authentication failed or wrong password
    throw new Error('Decryption failed: Invalid password or corrupted data');
  }
}

/**
 * Hashes data using SHA-256 (for non-security-critical hashing)
 *
 * @param data - Data to hash
 * @returns Hex-encoded hash
 */
export function hash(data: string): string {
  return createHash('sha256').update(data).digest('hex');
}

/**
 * Compares two strings in constant time to prevent timing attacks
 *
 * @param a - First string
 * @param b - Second string
 * @returns True if strings are equal
 */
export function constantTimeCompare(a: string, b: string): boolean {
  if (a.length !== b.length) {
    return false;
  }

  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }

  return result === 0;
}
