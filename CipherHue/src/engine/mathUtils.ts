/**
 * Pure modular arithmetic and deterministic passcode seeding helpers.
 * Note: This is an educational PRNG/hash (FNV-1a + Mulberry32), NOT cryptographic security.
 */

export function mod(n: number, m: number): number {
  const r = n % m;
  return r < 0 ? r + m : r;
}

export function mod256(n: number): number {
  return n & 255;
}

/**
 * Compute FNV-1a 32-bit hash of a passcode string. Returns 0 when empty so
 * blank passcodes leave user-configured sliders exact and transparent.
 */
export function hashPasscode(passcode: string): number {
  const trimmed = passcode.trim();
  if (!trimmed) return 0;
  let hash = 0x811c9dc5;
  for (let i = 0; i < trimmed.length; i++) {
    hash ^= trimmed.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/**
 * Derive a deterministic byte offset from passcode seed (0 when empty).
 */
export function derivePasscodeOffset(seed: number): number {
  if (seed === 0) return 0;
  return (seed ^ (seed >>> 8) ^ (seed >>> 16)) & 255;
}

/**
 * Mulberry32 deterministic PRNG seeded from a 32-bit integer.
 */
export function createSeededRandom(seed: number): () => number {
  let a = (seed || 0x9e3779b9) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const temp = y;
    y = x % y;
    x = temp;
  }
  return x;
}

/**
 * Extended Euclidean Algorithm: returns modular inverse of a mod m, or 1 if invalid.
 */
export function modInverse(a: number, m: number): number {
  const aNorm = mod(a, m);
  if (gcd(aNorm, m) !== 1) {
    throw new Error(`${a} has no modular inverse modulo ${m} because gcd(${aNorm}, ${m}) ≠ 1.`);
  }
  let t = 0;
  let newT = 1;
  let r = m;
  let newR = aNorm;

  while (newR !== 0) {
    const q = Math.floor(r / newR);
    [t, newT] = [newT, t - q * newT];
    [r, newR] = [newR, r - q * newR];
  }
  if (t < 0) t += m;
  return t;
}

/**
 * Valid odd multipliers coprime to 256 for reversible modular multiplication.
 */
export const VALID_MULTIPLIERS: Array<{ value: number; label: string; inverse: number }> = [
  3, 5, 7, 9, 11, 13, 15, 17, 29, 37, 45, 51, 73, 101, 129, 157, 199, 255
].map((value) => ({
  value,
  label: `${value}`,
  inverse: modInverse(value, 256)
}));

/**
 * Ensure a multiplier is odd (coprime to 256).
 */
export function ensureOddMultiplier(n: number): number {
  const clamped = Math.max(1, Math.min(255, Math.round(n)));
  return clamped % 2 === 0 ? clamped + 1 : clamped;
}

export function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (v: number) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

export function luminance(r: number, g: number, b: number): number {
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
