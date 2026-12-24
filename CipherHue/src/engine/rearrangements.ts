import { createSeededRandom, mod } from './mathUtils';
import type { ImageBufferData, TransformConfig } from './types';

export interface RearrangementMapping {
  /** dstMap[srcIdx] = dstIdx */
  dstMap: Int32Array;
  /** srcMap[dstIdx] = srcIdx */
  srcMap: Int32Array;
  edgeSwapCount?: number;
}

function buildIdentity(n: number): RearrangementMapping {
  const dstMap = new Int32Array(n);
  const srcMap = new Int32Array(n);
  for (let i = 0; i < n; i++) {
    dstMap[i] = i;
    srcMap[i] = i;
  }
  return { dstMap, srcMap };
}

function invertMap(dstMap: Int32Array): Int32Array {
  const srcMap = new Int32Array(dstMap.length);
  for (let i = 0; i < dstMap.length; i++) {
    srcMap[dstMap[i]] = i;
  }
  return srcMap;
}

/**
 * Generates spiral traversal pixel indices (length = w * h).
 */
export function buildSpiralOrder(w: number, h: number, counterClockwise: boolean): Int32Array {
  const total = w * h;
  const order = new Int32Array(total);
  let top = 0;
  let bottom = h - 1;
  let left = 0;
  let right = w - 1;
  let k = 0;

  if (!counterClockwise) {
    while (top <= bottom && left <= right) {
      for (let x = left; x <= right; x++) order[k++] = top * w + x;
      top++;
      for (let y = top; y <= bottom; y++) order[k++] = y * w + right;
      right--;
      if (top <= bottom) {
        for (let x = right; x >= left; x--) order[k++] = bottom * w + x;
        bottom--;
      }
      if (left <= right) {
        for (let y = bottom; y >= top; y--) order[k++] = y * w + left;
        left++;
      }
    }
  } else {
    while (top <= bottom && left <= right) {
      for (let y = top; y <= bottom; y++) order[k++] = y * w + left;
      left++;
      for (let x = left; x <= right; x++) order[k++] = bottom * w + x;
      bottom--;
      if (left <= right) {
        for (let y = bottom; y >= top; y--) order[k++] = y * w + right;
        right--;
      }
      if (top <= bottom) {
        for (let x = right; x >= left; x--) order[k++] = top * w + x;
        top++;
      }
    }
  }

  return order;
}

/**
 * Anti-diagonal scan order sorted by (x + y), then y. Works for any W x H.
 */
function buildDiagonalOrder(w: number, h: number): Int32Array {
  const total = w * h;
  const order = new Int32Array(total);
  let k = 0;
  const maxSum = w + h - 2;
  for (let s = 0; s <= maxSum; s++) {
    const startY = Math.max(0, s - (w - 1));
    const endY = Math.min(h - 1, s);
    for (let y = startY; y <= endY; y++) {
      const x = s - y;
      order[k++] = y * w + x;
    }
  }
  return order;
}

/**
 * Computes local luminance gradient around a movable pixel (where (x+y) is odd)
 * strictly using its fixed checkerboard anchor neighbors (where (x+y) is even).
 * Because anchors never move, encryption and decryption compute the exact same gradient!
 */
function computeAnchorGradient(data: Uint8ClampedArray, w: number, h: number, x: number, y: number): number {
  const lumAt = (px: number, py: number) => {
    const cx = Math.max(0, Math.min(w - 1, px));
    const cy = Math.max(0, Math.min(h - 1, py));
    const idx = (cy * w + cx) * 4;
    return 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
  };
  // For an odd (x+y) pixel, (x±1, y) and (x, y±1) are ALL even (x+y) anchors!
  const left = lumAt(x - 1, y);
  const right = lumAt(x + 1, y);
  const up = lumAt(x, y - 1);
  const down = lumAt(x, y + 1);
  return Math.abs(right - left) + Math.abs(down - up);
}

/**
 * Computes the strictly bijective rearrangement mapping for the selected algorithm.
 * For `exp-edge-aware`, it must receive the raw pre-color-transform image so anchor
 * pixels match identically during forward and inverse passes.
 */
export function computeRearrangementMapping(
  rawSource: ImageBufferData,
  config: TransformConfig,
  passcodeSeed: number
): RearrangementMapping {
  const { width: w, height: h } = rawSource;
  const total = w * h;

  if (config.rearrangement === 'none' || total <= 1) {
    return buildIdentity(total);
  }

  if (config.rearrangement === 'mirror') {
    const dstMap = new Int32Array(total);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const srcIdx = y * w + x;
        const dx = config.mirrorAxis === 'vertical' ? x : w - 1 - x;
        const dy = config.mirrorAxis === 'horizontal' ? y : h - 1 - y;
        dstMap[srcIdx] = dy * w + dx;
      }
    }
    return { dstMap, srcMap: invertMap(dstMap) };
  }

  if (config.rearrangement === 'diagonal') {
    const dstMap = new Int32Array(total);

    if (config.diagonalMode === 'anti-diagonal') {
      // Reverses pixel order inside each anti-diagonal line (x+y = constant). Self-inverse!
      const maxSum = w + h - 2;
      for (let s = 0; s <= maxSum; s++) {
        const startY = Math.max(0, s - (w - 1));
        const endY = Math.min(h - 1, s);
        for (let y = startY; y <= endY; y++) {
          const x = s - y;
          const mirrorY = startY + endY - y;
          const mirrorX = s - mirrorY;
          dstMap[y * w + x] = mirrorY * w + mirrorX;
        }
      }
      return { dstMap, srcMap: invertMap(dstMap) };
    }

    if (config.diagonalMode === 'diagonal-scan') {
      // Maps row-major order onto anti-diagonal scan traversal order with passcode shift.
      const order = buildDiagonalOrder(w, h);
      const shift = passcodeSeed ? mod(passcodeSeed, total) : 0;
      for (let i = 0; i < total; i++) {
        dstMap[i] = order[(i + shift) % total];
      }
      return { dstMap, srcMap: invertMap(dstMap) };
    }

    // diagonal-shear: invertible 2D modular shear along diagonal bands for any W x H
    const k = Math.max(1, Math.min(25, Math.round(config.diagonalStrength)));
    const pOffset = passcodeSeed ? mod(passcodeSeed, w) : 0;
    const qOffset = passcodeSeed ? mod(passcodeSeed >>> 8, h) : 0;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const x1 = mod(x + y * k + pOffset, w);
        const y1 = mod(y + x1 + qOffset, h);
        dstMap[y * w + x] = y1 * w + x1;
      }
    }
    return { dstMap, srcMap: invertMap(dstMap) };
  }

  if (config.rearrangement === 'spiral') {
    const order = buildSpiralOrder(w, h, config.spiralDirection === 'counter-clockwise');
    const dstMap = new Int32Array(total);
    const baseShift = Math.floor((mod(config.spiralShift, 100) / 100) * total);
    const passShift = passcodeSeed ? mod(passcodeSeed, total) : 0;
    const totalShift = mod(baseShift + passShift, total);

    for (let i = 0; i < total; i++) {
      dstMap[i] = order[(i + totalShift) % total];
    }
    return { dstMap, srcMap: invertMap(dstMap) };
  }

  if (config.rearrangement === 'rotate-rc') {
    const prng = createSeededRandom(passcodeSeed);
    const rowShifts = new Int32Array(h);
    const colShifts = new Int32Array(w);
    const baseRow = Math.round(config.rowShift);
    const baseCol = Math.round(config.colShift);

    for (let y = 0; y < h; y++) {
      if (config.rotationSelection === 'even' && y % 2 !== 0) {
        rowShifts[y] = 0;
      } else if (config.rotationSelection === 'odd' && y % 2 === 0) {
        rowShifts[y] = 0;
      } else if (config.rotationSelection === 'passcode-varied') {
        const extra = Math.floor(prng() * w);
        const scale = Math.round((baseRow / 100) * w * 0.5) + baseRow;
        rowShifts[y] = mod(scale + extra, w);
      } else {
        rowShifts[y] = mod(baseRow + (passcodeSeed ? mod(passcodeSeed + y * 31, w) : 0), w);
      }
    }

    for (let x = 0; x < w; x++) {
      if (config.rotationSelection === 'even' && x % 2 !== 0) {
        colShifts[x] = 0;
      } else if (config.rotationSelection === 'odd' && x % 2 === 0) {
        colShifts[x] = 0;
      } else if (config.rotationSelection === 'passcode-varied') {
        const extra = Math.floor(prng() * h);
        const scale = Math.round((baseCol / 100) * h * 0.5) + baseCol;
        colShifts[x] = mod(scale + extra, h);
      } else {
        colShifts[x] = mod(baseCol + (passcodeSeed ? mod((passcodeSeed >>> 5) + x * 17, h) : 0), h);
      }
    }

    const dstMap = new Int32Array(total);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        // Step 1: circularly shift row y right by rowShifts[y]
        const x1 = mod(x + rowShifts[y], w);
        // Step 2: circularly shift column x1 down by colShifts[x1]
        const y1 = mod(y + colShifts[x1], h);
        dstMap[y * w + x] = y1 * w + x1;
      }
    }
    return { dstMap, srcMap: invertMap(dstMap) };
  }

  // Experimental: Edge-Aware Rearrangement (100% bijective via checkerboard anchor invariant)
  if (config.rearrangement === 'exp-edge-aware') {
    const dstMap = new Int32Array(total);
    for (let i = 0; i < total; i++) dstMap[i] = i;

    const threshold = Math.max(5, Math.min(180, config.edgeThreshold));
    const edgeMovableIndices: number[] = [];

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        // Leave even checkerboard pixels as immutable anchors
        if ((x + y) % 2 === 0) continue;
        const grad = computeAnchorGradient(rawSource.data, w, h, x, y);
        if (grad >= threshold) {
          edgeMovableIndices.push(y * w + x);
        }
      }
    }

    const count = edgeMovableIndices.length;
    if (count > 1) {
      // Cyclically reverse/rotate only the high-gradient movable pixels along a deterministic key
      const shift = passcodeSeed ? Math.max(1, mod(passcodeSeed, count - 1)) : Math.max(1, Math.floor(count / 3));
      for (let i = 0; i < count; i++) {
        const fromIdx = edgeMovableIndices[i];
        const toIdx = edgeMovableIndices[(i + shift) % count];
        dstMap[fromIdx] = toIdx;
      }
    }

    return { dstMap, srcMap: invertMap(dstMap), edgeSwapCount: count };
  }

  return buildIdentity(total);
}

export function applyRearrangement(
  src: Uint8ClampedArray,
  mapping: RearrangementMapping,
  inverse: boolean
): Uint8ClampedArray {
  const out = new Uint8ClampedArray(src.length);
  const dstMap = mapping.dstMap;
  const total = dstMap.length;

  if (!inverse) {
    for (let i = 0; i < total; i++) {
      const si = i * 4;
      const di = dstMap[i] * 4;
      out[di] = src[si];
      out[di + 1] = src[si + 1];
      out[di + 2] = src[si + 2];
      out[di + 3] = src[si + 3];
    }
  } else {
    for (let i = 0; i < total; i++) {
      const si = dstMap[i] * 4;
      const di = i * 4;
      out[di] = src[si];
      out[di + 1] = src[si + 1];
      out[di + 2] = src[si + 2];
      out[di + 3] = src[si + 3];
    }
  }
  return out;
}

export function describeRearrangementFormula(
  config: TransformConfig,
  origX: number,
  origY: number,
  dstX: number,
  dstY: number,
  w: number,
  h: number
): string {
  switch (config.rearrangement) {
    case 'none':
      return `(x, y) → (${origX}, ${origY}) [unchanged]`;
    case 'mirror':
      if (config.mirrorAxis === 'horizontal') {
        return `(${w - 1} − ${origX}, ${origY}) = (${dstX}, ${dstY})`;
      }
      if (config.mirrorAxis === 'vertical') {
        return `(${origX}, ${h - 1} − ${origY}) = (${dstX}, ${dstY})`;
      }
      return `(${w - 1} − ${origX}, ${h - 1} − ${origY}) = (${dstX}, ${dstY})`;
    case 'diagonal':
      if (config.diagonalMode === 'anti-diagonal') {
        return `Anti-diag (x+y=${origX + origY}): (${origX}, ${origY}) → (${dstX}, ${dstY})`;
      }
      if (config.diagonalMode === 'diagonal-scan') {
        return `Diag-scan reorder: (${origX}, ${origY}) → (${dstX}, ${dstY})`;
      }
      return `Shear (k=${config.diagonalStrength}): (${origX}, ${origY}) → (${dstX}, ${dstY})`;
    case 'spiral':
      return `${config.spiralDirection === 'clockwise' ? 'CW' : 'CCW'} spiral (+${config.spiralShift}%): (${origX}, ${origY}) → (${dstX}, ${dstY})`;
    case 'rotate-rc':
      return `Row/Col shift (${config.rotationSelection}): (${origX}, ${origY}) → (${dstX}, ${dstY})`;
    case 'exp-edge-aware':
      if ((origX + origY) % 2 === 0) {
        return `Anchor pixel (fixed for exact edge recovery)`;
      }
      if (origX === dstX && origY === dstY) {
        return `Low gradient (<${config.edgeThreshold}): kept in place`;
      }
      return `Edge pixel swapped: (${origX}, ${origY}) → (${dstX}, ${dstY})`;
  }
}
