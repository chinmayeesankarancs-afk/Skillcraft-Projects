import type { ImageBufferData, TransformConfig } from './types';

/**
 * Genuine password-based authenticated encryption for CipherHue images using
 * the browser's native Web Crypto API:
 *   - Key Derivation: PBKDF2 (SHA-256, 210,000 iterations, unique 16-byte random salt)
 *   - Authenticated Encryption: AES-256-GCM (unique 12-byte random IV/nonce)
 *   - Associated Data (AAD): Entire binary prefix + public JSON header bound to GCM tag
 *
 * File Format (.cipherhue):
 *   [0..7]    ASCII magic "CIPHUE01" (8 bytes)
 *   [8]       Format version 0x01 (1 byte)
 *   [9..12]   uint32 BE PBKDF2 iteration count
 *   [13..28]  16-byte random salt
 *   [29..40]  12-byte random AES-GCM IV/nonce
 *   [41..44]  uint32 BE public header JSON byte length L
 *   [45..45+L-1] UTF-8 JSON public header (dimensions, kdf, cipher — NO password, NO key)
 *   [45+L..]  AES-256-GCM ciphertext + 16-byte auth tag of plaintext payload:
 *             [0..3] uint32 BE payload meta JSON length M
 *             [4..4+M-1] UTF-8 JSON { originalName, originalFormat, width, height, transformConfig }
 *             [4+M..] raw RGBA Uint8ClampedArray bytes of the visually transformed image
 */

const MAGIC = new TextEncoder().encode('CIPHUE01');
const FORMAT_VERSION = 1;
export const DEFAULT_PBKDF2_ITERATIONS = 210_000;
const SALT_LEN = 16;
const IV_LEN = 12;
const FIXED_PREFIX_LEN = 8 + 1 + 4 + SALT_LEN + IV_LEN + 4; // 45 bytes

export interface EncryptedPublicHeader {
  kdf: 'PBKDF2-SHA256';
  cipher: 'AES-256-GCM';
  iterations: number;
  width: number;
  height: number;
  createdAt: string;
}

export interface EncryptedPackage {
  bytes: Uint8Array;
  fileName: string;
  header: EncryptedPublicHeader;
  saltHex: string;
  ivHex: string;
  sizeBytes: number;
}

export interface DecryptedPayload {
  transformedImage: ImageBufferData;
  originalName: string;
  originalFormat: string;
  transformConfig: TransformConfig;
  header: EncryptedPublicHeader;
  saltHex: string;
  ivHex: string;
}

export interface PasswordStrength {
  score: 0 | 1 | 2 | 3 | 4;
  label: 'Empty' | 'Weak' | 'Fair' | 'Good' | 'Strong';
  color: string;
  checks: {
    length: boolean;
    mixedCase: boolean;
    number: boolean;
    symbol: boolean;
  };
}

export function evaluatePasswordStrength(password: string): PasswordStrength {
  const checks = {
    length: password.length >= 8,
    mixedCase: /[a-z]/.test(password) && /[A-Z]/.test(password),
    number: /\d/.test(password),
    symbol: /[^A-Za-z0-9]/.test(password)
  };

  if (!password) {
    return { score: 0, label: 'Empty', color: '#475569', checks };
  }

  let points = 0;
  if (password.length >= 6) points++;
  if (password.length >= 10) points++;
  if (checks.mixedCase) points++;
  if (checks.number) points++;
  if (checks.symbol) points++;

  if (points <= 1) return { score: 1, label: 'Weak', color: '#f87171', checks };
  if (points === 2) return { score: 2, label: 'Fair', color: '#fbbf24', checks };
  if (points === 3) return { score: 3, label: 'Good', color: '#38bdf8', checks };
  return { score: 4, label: 'Strong', color: '#2ee6d6', checks };
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function assertWebCryptoAvailable(): SubtleCrypto {
  if (typeof globalThis.crypto === 'undefined' || !globalThis.crypto.subtle) {
    throw new Error(
      'Web Crypto API is unavailable in this browser context. Open CipherHue over HTTPS or localhost.'
    );
  }
  return globalThis.crypto.subtle;
}

async function deriveAesKey(
  subtle: SubtleCrypto,
  password: string,
  salt: Uint8Array,
  iterations: number,
  usage: KeyUsage[]
): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const baseKey = await subtle.importKey(
    'raw',
    encoder.encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );

  return subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt as BufferSource,
      iterations,
      hash: 'SHA-256'
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    usage
  );
}

/**
 * Checks whether a raw byte buffer begins with the CipherHue encrypted magic header.
 */
export function isCipherHueFile(bytes: Uint8Array): boolean {
  if (bytes.byteLength < FIXED_PREFIX_LEN + 16) return false;
  for (let i = 0; i < MAGIC.length; i++) {
    if (bytes[i] !== MAGIC[i]) return false;
  }
  return bytes[8] === FORMAT_VERSION;
}

/**
 * Parses only the unencrypted public header from a .cipherhue buffer without
 * attempting decryption (used to display file metadata before unlocking).
 */
export function readEncryptedHeader(bytes: Uint8Array): {
  header: EncryptedPublicHeader;
  saltHex: string;
  ivHex: string;
  salt: Uint8Array;
  iv: Uint8Array;
  aadEnd: number;
} {
  if (!isCipherHueFile(bytes)) {
    throw new Error('This file is not a valid CipherHue encrypted (.cipherhue) file.');
  }

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const iterations = view.getUint32(9, false);
  if (iterations < 1000 || iterations > 5_000_000) {
    throw new Error('Invalid key-derivation parameters in encrypted file header.');
  }

  const salt = bytes.slice(13, 13 + SALT_LEN);
  const iv = bytes.slice(13 + SALT_LEN, 13 + SALT_LEN + IV_LEN);
  const headerLen = view.getUint32(41, false);
  const aadEnd = FIXED_PREFIX_LEN + headerLen;

  if (aadEnd >= bytes.byteLength - 16) {
    throw new Error('Encrypted file header appears truncated or corrupted.');
  }

  const decoder = new TextDecoder();
  const headerJson = decoder.decode(bytes.subarray(FIXED_PREFIX_LEN, aadEnd));
  let header: EncryptedPublicHeader;
  try {
    header = JSON.parse(headerJson) as EncryptedPublicHeader;
  } catch {
    throw new Error('Could not parse encrypted file metadata header.');
  }

  return {
    header,
    saltHex: bytesToHex(salt),
    ivHex: bytesToHex(iv),
    salt,
    iv,
    aadEnd
  };
}

/**
 * Encrypts the visually transformed RGBA pixel buffer and its private metadata
 * (including original name and transform config) using PBKDF2-SHA256 + AES-256-GCM.
 */
export async function encryptPackageWithPassword(args: {
  transformedImage: ImageBufferData;
  originalName: string;
  originalFormat: string;
  transformConfig: TransformConfig;
  password: string;
}): Promise<EncryptedPackage> {
  const { transformedImage, originalName, originalFormat, transformConfig, password } = args;
  if (!password) {
    throw new Error('Please enter a password before encrypting.');
  }

  const subtle = assertWebCryptoAvailable();
  const encoder = new TextEncoder();

  const salt = globalThis.crypto.getRandomValues(new Uint8Array(SALT_LEN));
  const iv = globalThis.crypto.getRandomValues(new Uint8Array(IV_LEN));
  const iterations = DEFAULT_PBKDF2_ITERATIONS;

  const header: EncryptedPublicHeader = {
    kdf: 'PBKDF2-SHA256',
    cipher: 'AES-256-GCM',
    iterations,
    width: transformedImage.width,
    height: transformedImage.height,
    createdAt: new Date().toISOString()
  };

  const headerBytes = encoder.encode(JSON.stringify(header));
  const aadEnd = FIXED_PREFIX_LEN + headerBytes.byteLength;
  const aad = new Uint8Array(aadEnd);
  const aadView = new DataView(aad.buffer);

  aad.set(MAGIC, 0);
  aad[8] = FORMAT_VERSION;
  aadView.setUint32(9, iterations, false);
  aad.set(salt, 13);
  aad.set(iv, 13 + SALT_LEN);
  aadView.setUint32(41, headerBytes.byteLength, false);
  aad.set(headerBytes, FIXED_PREFIX_LEN);

  // Build plaintext binary payload: [uint32 metaLen][metaJSON][RGBA bytes]
  const privateMeta = {
    originalName,
    originalFormat,
    width: transformedImage.width,
    height: transformedImage.height,
    transformConfig
  };
  const metaBytes = encoder.encode(JSON.stringify(privateMeta));
  const pixelBytes = transformedImage.data;
  const plaintext = new Uint8Array(4 + metaBytes.byteLength + pixelBytes.byteLength);
  const ptView = new DataView(plaintext.buffer);
  ptView.setUint32(0, metaBytes.byteLength, false);
  plaintext.set(metaBytes, 4);
  plaintext.set(pixelBytes, 4 + metaBytes.byteLength);

  const key = await deriveAesKey(subtle, password, salt, iterations, ['encrypt']);
  const ciphertextBuffer = await subtle.encrypt(
    {
      name: 'AES-GCM',
      iv: iv as BufferSource,
      additionalData: aad as BufferSource
    },
    key,
    plaintext as BufferSource
  );

  // Wipe plaintext buffer reference from memory promptly
  plaintext.fill(0);

  const ciphertext = new Uint8Array(ciphertextBuffer);
  const fullBytes = new Uint8Array(aad.byteLength + ciphertext.byteLength);
  fullBytes.set(aad, 0);
  fullBytes.set(ciphertext, aad.byteLength);

  const cleanBase = originalName.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]+/g, '-') || 'image';
  return {
    bytes: fullBytes,
    fileName: `${cleanBase}.cipherhue`,
    header,
    saltHex: bytesToHex(salt),
    ivHex: bytesToHex(iv),
    sizeBytes: fullBytes.byteLength
  };
}

/**
 * Decrypts and authenticates a .cipherhue file using the user's password.
 * Throws a descriptive error if the password is incorrect or the file was tampered with.
 */
export async function decryptPackageWithPassword(
  encryptedBytes: Uint8Array,
  password: string
): Promise<DecryptedPayload> {
  if (!password) {
    throw new Error('Please enter the decryption password.');
  }

  const subtle = assertWebCryptoAvailable();
  const { header, salt, iv, saltHex, ivHex, aadEnd } = readEncryptedHeader(encryptedBytes);
  const aad = encryptedBytes.subarray(0, aadEnd);
  const ciphertext = encryptedBytes.subarray(aadEnd);

  const key = await deriveAesKey(subtle, password, salt, header.iterations, ['decrypt']);

  let plaintextBuffer: ArrayBuffer;
  try {
    plaintextBuffer = await subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: iv as BufferSource,
        additionalData: aad as BufferSource
      },
      key,
      ciphertext as BufferSource
    );
  } catch {
    throw new Error(
      'Decryption failed — incorrect password or the encrypted file was modified. Original image cannot be restored.'
    );
  }

  const plaintext = new Uint8Array(plaintextBuffer);
  if (plaintext.byteLength < 8) {
    throw new Error('Decrypted payload is incomplete or corrupted.');
  }

  const view = new DataView(plaintext.buffer, plaintext.byteOffset, plaintext.byteLength);
  const metaLen = view.getUint32(0, false);
  const pixelStart = 4 + metaLen;
  if (pixelStart >= plaintext.byteLength) {
    throw new Error('Decrypted metadata header is invalid.');
  }

  const decoder = new TextDecoder();
  const meta = JSON.parse(decoder.decode(plaintext.subarray(4, pixelStart))) as {
    originalName: string;
    originalFormat: string;
    width: number;
    height: number;
    transformConfig: TransformConfig;
  };

  const expectedPixelBytes = meta.width * meta.height * 4;
  const rawPixels = plaintext.slice(pixelStart);
  if (rawPixels.byteLength !== expectedPixelBytes) {
    throw new Error('Decrypted pixel buffer dimensions do not match image metadata.');
  }

  return {
    transformedImage: {
      width: meta.width,
      height: meta.height,
      data: new Uint8ClampedArray(rawPixels)
    },
    originalName: meta.originalName,
    originalFormat: meta.originalFormat,
    transformConfig: meta.transformConfig,
    header,
    saltHex,
    ivHex
  };
}

export function downloadEncryptedPackage(pkg: EncryptedPackage): void {
  const blob = new Blob([pkg.bytes as BlobPart], { type: 'application/octet-stream' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = pkg.fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
