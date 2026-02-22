/**
 * @reportharvest/crypto
 *
 * Zero-knowledge encryption utilities for ReportHarvest
 *
 * SECURITY CRITICAL: This package implements AES-256-GCM encryption
 * for portal credentials. All credentials are encrypted client-side
 * before being sent to the server.
 *
 * @see {@link https://owasp.org/www-project-cryptographic-storage-cheat-sheet/}
 */

export {
  deriveKey,
  generateSalt,
  encrypt,
  decrypt,
  hash,
  constantTimeCompare,
  EncryptedData
} from './encryption';
