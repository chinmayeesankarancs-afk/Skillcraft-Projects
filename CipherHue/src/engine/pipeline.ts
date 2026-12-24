import { applyColorTransform, deriveColorParams, describeColorFormula } from './colorOps';
import { hashPasscode, luminance } from './mathUtils';
import {
  applyRearrangement,
  computeRearrangementMapping,
  describeRearrangementFormula
} from './rearrangements';
import { COLOR_OP_META, REARRANGEMENT_META } from './catalog';
import type {
  ImageBufferData,
  PixelInspectionInfo,
  TransformConfig,
  TransformOutput,
  VerificationResult
} from './types';

function computeStats(
  original: Uint8ClampedArray,
  transformed: Uint8ClampedArray,
  durationMs: number,
  edgeSwapCount?: number
) {
  const totalPixels = original.length / 4;
  let changedPixels = 0;
  let sumDelta = 0;
  let sumLumBefore = 0;
  let sumLumAfter = 0;

  for (let i = 0; i < original.length; i += 4) {
    const dr = Math.abs(original[i] - transformed[i]);
    const dg = Math.abs(original[i + 1] - transformed[i + 1]);
    const db = Math.abs(original[i + 2] - transformed[i + 2]);
    if (dr !== 0 || dg !== 0 || db !== 0) {
      changedPixels++;
    }
    sumDelta += dr + dg + db;
    sumLumBefore += luminance(original[i], original[i + 1], original[i + 2]);
    sumLumAfter += luminance(transformed[i], transformed[i + 1], transformed[i + 2]);
  }

  return {
    durationMs,
    totalPixels,
    changedPixels,
    avgChannelDelta: totalPixels > 0 ? sumDelta / (totalPixels * 3) : 0,
    meanBrightnessBefore: totalPixels > 0 ? sumLumBefore / totalPixels : 0,
    meanBrightnessAfter: totalPixels > 0 ? sumLumAfter / totalPixels : 0,
    edgeSwapCount
  };
}

/**
 * Forward Encryption Pipeline:
 *   1. Compute strictly bijective spatial rearrangement on raw image
 *   2. Rearrange pixels
 *   3. Apply strictly bijective RGB colour math / experimental diffusion
 */
export function encryptImage(source: ImageBufferData, config: TransformConfig): TransformOutput {
  const start = performance.now();
  const passcodeSeed = hashPasscode(config.passcode);
  const mapping = computeRearrangementMapping(source, config, passcodeSeed);
  const colorParams = deriveColorParams(config, passcodeSeed);

  const rearranged = applyRearrangement(source.data, mapping, false);
  const finalData = applyColorTransform(rearranged, config, colorParams, false);

  const durationMs = performance.now() - start;

  return {
    image: {
      width: source.width,
      height: source.height,
      data: finalData
    },
    dstMap: mapping.dstMap,
    srcMap: mapping.srcMap,
    effectiveOffset: colorParams.effectiveOffset,
    effectiveMultiplier: colorParams.effectiveMultiplier,
    multiplierInverse: colorParams.multiplierInverse,
    passcodeSeed,
    stats: computeStats(source.data, finalData, durationMs, mapping.edgeSwapCount)
  };
}

/**
 * Exact Inverse Decryption Pipeline:
 *   1. Invert RGB colour math / experimental diffusion
 *   2. Compute the rearrangement mapping on the recovered spatial buffer
 *      (identical to raw source when parameters match — crucial for edge-aware!)
 *   3. Invert spatial rearrangement
 */
export function decryptImage(encrypted: ImageBufferData, config: TransformConfig): ImageBufferData {
  const passcodeSeed = hashPasscode(config.passcode);
  const colorParams = deriveColorParams(config, passcodeSeed);

  const colorRestored = applyColorTransform(encrypted.data, config, colorParams, true);
  const colorRestoredBuffer: ImageBufferData = {
    width: encrypted.width,
    height: encrypted.height,
    data: colorRestored
  };

  const mapping = computeRearrangementMapping(colorRestoredBuffer, config, passcodeSeed);
  const finalData = applyRearrangement(colorRestored, mapping, true);

  return {
    width: encrypted.width,
    height: encrypted.height,
    data: finalData
  };
}

/**
 * Pixel-by-pixel RGBA verification comparing restored buffer against original.
 */
export function verifyExactMatch(
  original: ImageBufferData,
  restored: ImageBufferData,
  durationMs = 0
): VerificationResult {
  const totalPixels = original.width * original.height;
  if (
    original.width !== restored.width ||
    original.height !== restored.height ||
    original.data.length !== restored.data.length
  ) {
    return {
      exactMatch: false,
      totalPixels,
      differingPixels: totalPixels,
      maxChannelError: 255,
      meanChannelError: 255,
      matchPercentage: 0,
      durationMs
    };
  }

  let differingPixels = 0;
  let maxChannelError = 0;
  let totalError = 0;

  for (let i = 0; i < original.data.length; i += 4) {
    const dr = Math.abs(original.data[i] - restored.data[i]);
    const dg = Math.abs(original.data[i + 1] - restored.data[i + 1]);
    const db = Math.abs(original.data[i + 2] - restored.data[i + 2]);
    const da = Math.abs(original.data[i + 3] - restored.data[i + 3]);

    if (dr !== 0 || dg !== 0 || db !== 0 || da !== 0) {
      differingPixels++;
    }
    const localMax = Math.max(dr, dg, db, da);
    if (localMax > maxChannelError) maxChannelError = localMax;
    totalError += dr + dg + db + da;
  }

  return {
    exactMatch: differingPixels === 0,
    totalPixels,
    differingPixels,
    maxChannelError,
    meanChannelError: totalPixels > 0 ? totalError / (totalPixels * 4) : 0,
    matchPercentage: totalPixels > 0 ? ((totalPixels - differingPixels) / totalPixels) * 100 : 100,
    durationMs
  };
}

/**
 * Builds rich inspection metadata for a selected pixel coordinate.
 */
export function inspectPixelAt(
  original: ImageBufferData,
  transformed: TransformOutput,
  config: TransformConfig,
  x: number,
  y: number,
  viewSource: 'original' | 'transformed'
): PixelInspectionInfo {
  const { width: w, height: h } = original;
  const clampedX = Math.max(0, Math.min(w - 1, Math.floor(x)));
  const clampedY = Math.max(0, Math.min(h - 1, Math.floor(y)));
  const idx = clampedY * w + clampedX;

  let origIdx = idx;
  let transIdx = idx;
  if (viewSource === 'original') {
    transIdx = transformed.dstMap[idx];
  } else {
    origIdx = transformed.srcMap[idx];
  }

  const origX = origIdx % w;
  const origY = Math.floor(origIdx / w);
  const transX = transIdx % w;
  const transY = Math.floor(transIdx / w);

  const oi = origIdx * 4;
  const ti = transIdx * 4;
  const originalRGBA: [number, number, number, number] = [
    original.data[oi],
    original.data[oi + 1],
    original.data[oi + 2],
    original.data[oi + 3]
  ];
  const transformedRGBA: [number, number, number, number] = [
    transformed.image.data[ti],
    transformed.image.data[ti + 1],
    transformed.image.data[ti + 2],
    transformed.image.data[ti + 3]
  ];

  const colorParams = deriveColorParams(config, transformed.passcodeSeed);
  const rearrMeta = REARRANGEMENT_META.find((m) => m.id === config.rearrangement);
  const colorMeta = COLOR_OP_META.find((m) => m.id === config.colorOp);

  return {
    viewSource,
    originalX: origX,
    originalY: origY,
    transformedX: transX,
    transformedY: transY,
    originalRGBA,
    transformedRGBA,
    rearrangementName: rearrMeta?.label ?? config.rearrangement,
    colorOpName: colorMeta?.label ?? config.colorOp,
    positionChanged: origX !== transX || origY !== transY,
    positionFormula: describeRearrangementFormula(config, origX, origY, transX, transY, w, h),
    colorFormula: describeColorFormula(config, colorParams, originalRGBA, transformedRGBA),
    alphaNote: originalRGBA[3] < 255 ? `Alpha ${originalRGBA[3]} preserved intact` : undefined
  };
}

/**
 * Computes normalized RGB histogram bins (64 buckets across 0..255) for visual comparisons.
 */
export function computeHistogram(buffer: ImageBufferData, bins = 48): { r: number[]; g: number[]; b: number[] } {
  const r = new Array<number>(bins).fill(0);
  const g = new Array<number>(bins).fill(0);
  const b = new Array<number>(bins).fill(0);
  const step = Math.max(1, Math.floor((buffer.data.length / 4) / 20000));

  for (let i = 0; i < buffer.data.length; i += 4 * step) {
    r[Math.min(bins - 1, Math.floor((buffer.data[i] / 256) * bins))]++;
    g[Math.min(bins - 1, Math.floor((buffer.data[i + 1] / 256) * bins))]++;
    b[Math.min(bins - 1, Math.floor((buffer.data[i + 2] / 256) * bins))]++;
  }

  const maxVal = Math.max(1, ...r, ...g, ...b);
  return {
    r: r.map((v) => v / maxVal),
    g: g.map((v) => v / maxVal),
    b: b.map((v) => v / maxVal)
  };
}
