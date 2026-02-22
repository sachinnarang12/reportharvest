import {
  deriveKey,
  generateSalt,
  encrypt,
  decrypt,
  hash,
  constantTimeCompare,
  EncryptedData
} from './encryption';

describe('Encryption Module', () => {
  describe('deriveKey', () => {
    it('should derive a key from password and salt', () => {
      const password = 'testPassword123';
      const salt = 'testSalt123';

      const key = deriveKey(password, salt);

      expect(key).toBeInstanceOf(Buffer);
      expect(key.length).toBe(32); // 256 bits
    });

    it('should derive the same key for same password and salt', () => {
      const password = 'testPassword123';
      const salt = 'testSalt123';

      const key1 = deriveKey(password, salt);
      const key2 = deriveKey(password, salt);

      expect(key1.equals(key2)).toBe(true);
    });

    it('should derive different keys for different passwords', () => {
      const salt = 'testSalt123';

      const key1 = deriveKey('password1', salt);
      const key2 = deriveKey('password2', salt);

      expect(key1.equals(key2)).toBe(false);
    });

    it('should derive different keys for different salts', () => {
      const password = 'testPassword123';

      const key1 = deriveKey(password, 'salt1');
      const key2 = deriveKey(password, 'salt2');

      expect(key1.equals(key2)).toBe(false);
    });

    it('should throw error for empty password', () => {
      expect(() => deriveKey('', 'salt')).toThrow('Password cannot be empty');
    });

    it('should throw error for empty salt', () => {
      expect(() => deriveKey('password', '')).toThrow('Salt cannot be empty');
    });
  });

  describe('generateSalt', () => {
    it('should generate a random salt of default length', () => {
      const salt = generateSalt();

      expect(typeof salt).toBe('string');
      expect(salt.length).toBe(64); // 32 bytes = 64 hex chars
    });

    it('should generate a random salt of custom length', () => {
      const salt = generateSalt(16);

      expect(typeof salt).toBe('string');
      expect(salt.length).toBe(32); // 16 bytes = 32 hex chars
    });

    it('should generate different salts each time', () => {
      const salt1 = generateSalt();
      const salt2 = generateSalt();

      expect(salt1).not.toBe(salt2);
    });

    it('should throw error for salt length less than 16 bytes', () => {
      expect(() => generateSalt(15)).toThrow('Salt must be at least 16 bytes');
    });
  });

  describe('encrypt and decrypt', () => {
    const password = 'strongPassword123!';
    const plaintext = 'Sensitive data to encrypt';

    it('should encrypt and decrypt data successfully', () => {
      const encrypted = encrypt(plaintext, password);

      expect(encrypted).toHaveProperty('ciphertext');
      expect(encrypted).toHaveProperty('iv');
      expect(encrypted).toHaveProperty('authTag');
      expect(encrypted).toHaveProperty('salt');

      const decrypted = decrypt(encrypted, password);

      expect(decrypted).toBe(plaintext);
    });

    it('should encrypt the same plaintext to different ciphertexts (random IV)', () => {
      const encrypted1 = encrypt(plaintext, password);
      const encrypted2 = encrypt(plaintext, password);

      // Different IVs
      expect(encrypted1.iv).not.toBe(encrypted2.iv);
      // Different ciphertexts
      expect(encrypted1.ciphertext).not.toBe(encrypted2.ciphertext);
    });

    it('should use provided salt if given', () => {
      const customSalt = generateSalt();
      const encrypted = encrypt(plaintext, password, customSalt);

      expect(encrypted.salt).toBe(customSalt);

      const decrypted = decrypt(encrypted, password);
      expect(decrypted).toBe(plaintext);
    });

    it('should fail to decrypt with wrong password', () => {
      const encrypted = encrypt(plaintext, password);

      expect(() => decrypt(encrypted, 'wrongPassword')).toThrow(
        'Decryption failed: Invalid password or corrupted data'
      );
    });

    it('should fail to decrypt with tampered ciphertext', () => {
      const encrypted = encrypt(plaintext, password);

      // Tamper with ciphertext
      const tampered: EncryptedData = {
        ...encrypted,
        ciphertext: encrypted.ciphertext.substring(0, encrypted.ciphertext.length - 2) + 'ff'
      };

      expect(() => decrypt(tampered, password)).toThrow(
        'Decryption failed: Invalid password or corrupted data'
      );
    });

    it('should fail to decrypt with tampered auth tag', () => {
      const encrypted = encrypt(plaintext, password);

      // Tamper with auth tag
      const tampered: EncryptedData = {
        ...encrypted,
        authTag: encrypted.authTag.substring(0, encrypted.authTag.length - 2) + 'ff'
      };

      expect(() => decrypt(tampered, password)).toThrow(
        'Decryption failed: Invalid password or corrupted data'
      );
    });

    it('should throw error when encrypting empty plaintext', () => {
      expect(() => encrypt('', password)).toThrow('Plaintext cannot be empty');
    });

    it('should throw error when decrypting with empty ciphertext', () => {
      const encrypted: EncryptedData = {
        ciphertext: '',
        iv: 'test',
        authTag: 'test',
        salt: 'test'
      };

      expect(() => decrypt(encrypted, password)).toThrow('Ciphertext cannot be empty');
    });

    it('should throw error when decrypting with empty IV', () => {
      const encrypted: EncryptedData = {
        ciphertext: 'test',
        iv: '',
        authTag: 'test',
        salt: 'test'
      };

      expect(() => decrypt(encrypted, password)).toThrow('IV cannot be empty');
    });

    it('should throw error when decrypting with empty auth tag', () => {
      const encrypted: EncryptedData = {
        ciphertext: 'test',
        iv: 'test',
        authTag: '',
        salt: 'test'
      };

      expect(() => decrypt(encrypted, password)).toThrow('Auth tag cannot be empty');
    });

    it('should throw error when decrypting with empty salt', () => {
      const encrypted: EncryptedData = {
        ciphertext: 'test',
        iv: 'test',
        authTag: 'test',
        salt: ''
      };

      expect(() => decrypt(encrypted, password)).toThrow('Salt cannot be empty');
    });

    it('should handle Unicode characters correctly', () => {
      const unicodePlaintext = '🔐 Secret: 你好世界 مرحبا';
      const encrypted = encrypt(unicodePlaintext, password);
      const decrypted = decrypt(encrypted, password);

      expect(decrypted).toBe(unicodePlaintext);
    });

    it('should handle large data correctly', () => {
      const largePlaintext = 'A'.repeat(10000);
      const encrypted = encrypt(largePlaintext, password);
      const decrypted = decrypt(encrypted, password);

      expect(decrypted).toBe(largePlaintext);
    });

    it('should handle JSON data correctly', () => {
      const jsonData = JSON.stringify({
        username: 'user@example.com',
        password: 'secretPassword123',
        mfaToken: '123456'
      });

      const encrypted = encrypt(jsonData, password);
      const decrypted = decrypt(encrypted, password);

      expect(decrypted).toBe(jsonData);
      expect(JSON.parse(decrypted)).toEqual(JSON.parse(jsonData));
    });
  });

  describe('hash', () => {
    it('should hash data using SHA-256', () => {
      const data = 'test data';
      const hashed = hash(data);

      expect(typeof hashed).toBe('string');
      expect(hashed.length).toBe(64); // SHA-256 = 32 bytes = 64 hex chars
    });

    it('should produce the same hash for the same input', () => {
      const data = 'test data';

      const hash1 = hash(data);
      const hash2 = hash(data);

      expect(hash1).toBe(hash2);
    });

    it('should produce different hashes for different inputs', () => {
      const hash1 = hash('data1');
      const hash2 = hash('data2');

      expect(hash1).not.toBe(hash2);
    });
  });

  describe('constantTimeCompare', () => {
    it('should return true for equal strings', () => {
      const str = 'testString123';

      expect(constantTimeCompare(str, str)).toBe(true);
    });

    it('should return false for different strings of same length', () => {
      expect(constantTimeCompare('testString123', 'testString124')).toBe(false);
    });

    it('should return false for strings of different lengths', () => {
      expect(constantTimeCompare('short', 'longer string')).toBe(false);
    });

    it('should return true for empty strings', () => {
      expect(constantTimeCompare('', '')).toBe(true);
    });

    it('should handle Unicode correctly', () => {
      expect(constantTimeCompare('你好', '你好')).toBe(true);
      expect(constantTimeCompare('你好', '世界')).toBe(false);
    });
  });
});
