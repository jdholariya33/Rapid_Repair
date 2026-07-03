import crypto from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 16;
const AUTH_TAG_LENGTH = 16;

/**
 * Derives a 32-byte key from the env variable using SHA-256.
 * This means the env variable can be any length — no more crashes.
 */
function getKey(): Buffer {
  const raw = process.env.ADDRESS_ENCRYPTION_KEY;
  if (!raw) {
    throw new Error('ADDRESS_ENCRYPTION_KEY environment variable is not set');
  }
  // Use SHA-256 to always produce exactly 32 bytes regardless of input length
  return crypto.createHash('sha256').update(raw, 'utf8').digest();
}

/**
 * Encrypts plaintext using AES-256-GCM.
 * Returns a base64 string: IV (16b) + AuthTag (16b) + CipherText
 */
export function encrypt(plaintext: string): string {
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, getKey(), iv);
  const encrypted = Buffer.concat([
    cipher.update(plaintext, 'utf8'),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();
  const packed = Buffer.concat([iv, authTag, encrypted]);
  return packed.toString('base64');
}

/**
 * Decrypts a base64 string produced by `encrypt`.
 */
export function decrypt(ciphertext: string): string {
  const packed = Buffer.from(ciphertext, 'base64');
  const iv = packed.subarray(0, IV_LENGTH);
  const authTag = packed.subarray(IV_LENGTH, IV_LENGTH + AUTH_TAG_LENGTH);
  const encrypted = packed.subarray(IV_LENGTH + AUTH_TAG_LENGTH);
  const decipher = crypto.createDecipheriv(ALGORITHM, getKey(), iv);
  decipher.setAuthTag(authTag);
  return decipher.update(encrypted).toString('utf8') + decipher.final('utf8');
}
