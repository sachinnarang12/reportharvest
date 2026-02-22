# @reportharvest/crypto

**Security-critical encryption utilities for ReportHarvest**

This package implements zero-knowledge encryption for portal credentials using AES-256-GCM with PBKDF2 key derivation.

## Security Architecture

### Key Derivation
- **Algorithm**: PBKDF2 with SHA-256
- **Iterations**: 600,000 (OWASP 2024 recommendation)
- **Key Length**: 256 bits
- **Salt**: Unique per portal (minimum 16 bytes)

### Encryption
- **Algorithm**: AES-256-GCM (Authenticated Encryption)
- **IV Length**: 12 bytes (random per encryption)
- **Auth Tag**: 16 bytes (verifies data integrity)

### Zero-Knowledge Design
1. User password derives encryption key **client-side**
2. Credentials encrypted **before** sending to server
3. Server stores encrypted blob + salt (cannot decrypt)
4. Worker decrypts only during task execution

## Usage

### Encrypting Credentials

```typescript
import { encrypt, generateSalt } from '@reportharvest/crypto';

// Generate unique salt for this portal
const salt = generateSalt();

// Encrypt credentials client-side
const credentials = JSON.stringify({
  username: 'user@example.com',
  password: 'secretPassword123'
});

const encrypted = encrypt(credentials, userPassword, salt);

// Send to server: { encrypted, salt }
```

### Decrypting Credentials

```typescript
import { decrypt } from '@reportharvest/crypto';

// Retrieve from database
const encryptedData = {
  ciphertext: '...',
  iv: '...',
  authTag: '...',
  salt: '...'
};

// Decrypt with user password
const credentials = decrypt(encryptedData, userPassword);
const parsed = JSON.parse(credentials);
```

### Key Derivation

```typescript
import { deriveKey } from '@reportharvest/crypto';

// Derive encryption key from password
const key = deriveKey(userPassword, salt);
```

## API Reference

### `encrypt(plaintext: string, password: string, salt?: string): EncryptedData`

Encrypts plaintext using AES-256-GCM.

**Parameters:**
- `plaintext` - Data to encrypt
- `password` - User's password for key derivation
- `salt` - (Optional) Unique salt; generates new one if not provided

**Returns:** `EncryptedData` object with ciphertext, IV, auth tag, and salt

**Throws:** Error if plaintext is empty

---

### `decrypt(encryptedData: EncryptedData, password: string): string`

Decrypts ciphertext using AES-256-GCM.

**Parameters:**
- `encryptedData` - Encrypted data structure
- `password` - User's password for key derivation

**Returns:** Decrypted plaintext

**Throws:** Error if authentication fails or password is incorrect

---

### `deriveKey(password: string, salt: string): Buffer`

Derives encryption key using PBKDF2.

**Parameters:**
- `password` - User's password
- `salt` - Unique salt (minimum 16 bytes)

**Returns:** 32-byte derived key as Buffer

**Throws:** Error if password or salt is empty

---

### `generateSalt(length?: number): string`

Generates cryptographically secure random salt.

**Parameters:**
- `length` - (Optional) Salt length in bytes (default: 32)

**Returns:** Hex-encoded salt string

**Throws:** Error if length < 16 bytes

---

### `hash(data: string): string`

Hashes data using SHA-256 (for non-security-critical hashing).

**Parameters:**
- `data` - Data to hash

**Returns:** Hex-encoded hash

---

### `constantTimeCompare(a: string, b: string): boolean`

Compares two strings in constant time to prevent timing attacks.

**Parameters:**
- `a` - First string
- `b` - Second string

**Returns:** `true` if strings are equal

## Security Considerations

### ✅ DO
- Generate unique salt per portal
- Derive keys client-side
- Use HTTPS in production
- Store salts securely
- Log encryption/decryption events

### ❌ DON'T
- Reuse salts across portals
- Send plaintext credentials over network
- Change master salt after deployment
- Log plaintext credentials
- Use custom crypto algorithms

## Testing

Run comprehensive test suite:

```bash
pnpm test
```

Run with coverage (requires 100%):

```bash
pnpm test:coverage
```

## Compliance

This implementation follows:
- OWASP Cryptographic Storage Cheat Sheet
- NIST SP 800-132 (PBKDF2)
- FIPS 197 (AES)
- NIST SP 800-38D (GCM)

## License

Proprietary - All rights reserved
