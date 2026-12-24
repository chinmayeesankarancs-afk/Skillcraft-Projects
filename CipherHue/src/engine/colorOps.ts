import { derivePasscodeOffset, ensureOddMultiplier, mod256, modInverse } from './mathUtils';
import type { TransformConfig } from './types';

export interface ColorTransformParams {
  effectiveOffset: number;
  effectiveMultiplier: number;
  multiplierInverse: number;
  iv: [number, number, number];
  behaviourKey: number;
}

export function deriveColorParams(config: TransformConfig, passcodeSeed: number): ColorTransformParams {
  const passOffset = derivePasscodeOffset(passcodeSeed);
  const effectiveOffset = mod256(Math.round(config.modOffset) + passOffset);
  const effectiveMultiplier = ensureOddMultiplier(config.multiplier);
  const multiplierInverse = modInverse(effectiveMultiplier, 256);

  const iv: [number, number, number] = [
    mod256(passOffset ^ 0x5a ^ config.diffusionStrength),
    mod256(((passcodeSeed >>> 8) & 255) ^ 0x3c ^ (config.diffusionStrength * 3)),
    mod256(((passcodeSeed >>> 16) & 255) ^ 0x99 ^ (config.diffusionStrength * 7))
  ];
  const behaviourKey = mod256(Math.round(config.modOffset) + passOffset + 19);

  return {
    effectiveOffset,
    effectiveMultiplier,
    multiplierInverse,
    iv,
    behaviourKey
  };
}

/**
 * Nonlinear channel mixing function used inside our bijective Feistel-like RGB round.
 */
function behaviourMix(a: number, b: number, key: number): number {
  const avg = (a + b) >> 1;
  return mod256((a ^ b) + avg + key);
}

/**
 * Applies the selected mathematical or experimental colour transform in-place
 * to a newly allocated copy of the RGBA pixel buffer (leaving Alpha intact).
 */
export function applyColorTransform(
  src: Uint8ClampedArray,
  config: TransformConfig,
  params: ColorTransformParams,
  inverse: boolean
): Uint8ClampedArray {
  const out = new Uint8ClampedArray(src.length);
  const { effectiveOffset, effectiveMultiplier, multiplierInverse, iv, behaviourKey } = params;
  const op = config.colorOp;

  if (op === 'none') {
    out.set(src);
    return out;
  }

  // Experimental: Neighbour-Dependent (chained CBC-like diffusion modulo 256)
  if (op === 'exp-neighbour') {
    const k = mod256(config.diffusionStrength + effectiveOffset);
    let prevR = iv[0];
    let prevG = iv[1];
    let prevB = iv[2];

    for (let i = 0; i < src.length; i += 4) {
      const r = src[i];
      const g = src[i + 1];
      const b = src[i + 2];
      const a = src[i + 3];

      if (!inverse) {
        const nr = mod256(r + prevR + k);
        const ng = mod256(g + prevG + k);
        const nb = mod256(b + prevB + k);
        out[i] = nr;
        out[i + 1] = ng;
        out[i + 2] = nb;
        out[i + 3] = a;
        prevR = nr;
        prevG = ng;
        prevB = nb;
      } else {
        out[i] = mod256(r - prevR - k);
        out[i + 1] = mod256(g - prevG - k);
        out[i + 2] = mod256(b - prevB - k);
        out[i + 3] = a;
        prevR = r;
        prevG = g;
        prevB = b;
      }
    }
    return out;
  }

  // Experimental: Pixel Behaviour Mapping (strictly bijective cross-channel Feistel-like rounds)
  if (op === 'exp-behaviour') {
    const rounds = Math.max(1, Math.min(4, Math.round(config.behaviourRounds)));
    for (let i = 0; i < src.length; i += 4) {
      let r = src[i];
      let g = src[i + 1];
      let b = src[i + 2];
      const a = src[i + 3];

      if (!inverse) {
        for (let rd = 0; rd < rounds; rd++) {
          const rk = mod256(behaviourKey + rd * 47);
          r = mod256(r + behaviourMix(g, b, rk));
          g = mod256(g + behaviourMix(r, b, mod256(rk + 31)));
          b = mod256(b + behaviourMix(r, g, mod256(rk + 73)));
        }
      } else {
        for (let rd = rounds - 1; rd >= 0; rd--) {
          const rk = mod256(behaviourKey + rd * 47);
          b = mod256(b - behaviourMix(r, g, mod256(rk + 73)));
          g = mod256(g - behaviourMix(r, b, mod256(rk + 31)));
          r = mod256(r - behaviourMix(g, b, rk));
        }
      }

      out[i] = r;
      out[i + 1] = g;
      out[i + 2] = b;
      out[i + 3] = a;
    }
    return out;
  }

  // Standard pixel-wise mathematical operations
  for (let i = 0; i < src.length; i += 4) {
    let r = src[i];
    let g = src[i + 1];
    let b = src[i + 2];
    const a = src[i + 3];

    switch (op) {
      case 'mod-add': {
        const delta = inverse ? -effectiveOffset : effectiveOffset;
        r = mod256(r + delta);
        g = mod256(g + delta);
        b = mod256(b + delta);
        break;
      }
      case 'mod-sub': {
        const delta = inverse ? effectiveOffset : -effectiveOffset;
        r = mod256(r + delta);
        g = mod256(g + delta);
        b = mod256(b + delta);
        break;
      }
      case 'channel-rotate': {
        const origR = r;
        const origG = g;
        const origB = b;
        if (config.channelRotateMode === 'rgb-right') {
          if (!inverse) {
            r = origB;
            g = origR;
            b = origG;
          } else {
            r = origG;
            g = origB;
            b = origR;
          }
        } else if (config.channelRotateMode === 'rgb-left') {
          if (!inverse) {
            r = origG;
            g = origB;
            b = origR;
          } else {
            r = origB;
            g = origR;
            b = origG;
          }
        } else if (config.channelRotateMode === 'swap-rb') {
          r = origB;
          b = origR;
        } else if (config.channelRotateMode === 'swap-rg') {
          r = origG;
          g = origR;
        } else if (config.channelRotateMode === 'swap-gb') {
          g = origB;
          b = origG;
        }
        break;
      }
      case 'complement': {
        if (config.complementChannels === 'rgb' || config.complementChannels === 'r-only') r = 255 - r;
        if (config.complementChannels === 'rgb' || config.complementChannels === 'g-only') g = 255 - g;
        if (config.complementChannels === 'rgb' || config.complementChannels === 'b-only') b = 255 - b;
        break;
      }
      case 'mod-mul': {
        const factor = inverse ? multiplierInverse : effectiveMultiplier;
        r = mod256(r * factor);
        g = mod256(g * factor);
        b = mod256(b * factor);
        break;
      }
    }

    out[i] = r;
    out[i + 1] = g;
    out[i + 2] = b;
    out[i + 3] = a;
  }

  return out;
}

export function describeColorFormula(
  config: TransformConfig,
  params: ColorTransformParams,
  origRGBA: [number, number, number, number],
  transRGBA: [number, number, number, number]
): string {
  const [r, g, b] = origRGBA;
  const [tr, tg, tb] = transRGBA;
  const k = params.effectiveOffset;

  switch (config.colorOp) {
    case 'none':
      return `No colour math — RGB remains (${r}, ${g}, ${b})`;
    case 'mod-add':
      return `(${r}+${k}) mod 256 = ${tr} · G:${tg} · B:${tb}`;
    case 'mod-sub':
      return `(${r}−${k}) mod 256 = ${tr} · G:${tg} · B:${tb}`;
    case 'channel-rotate': {
      const mapLabel: Record<typeof config.channelRotateMode, string> = {
        'rgb-right': 'R→G, G→B, B→R',
        'rgb-left': 'R→B, G→R, B→G',
        'swap-rb': 'R ↔ B',
        'swap-rg': 'R ↔ G',
        'swap-gb': 'G ↔ B'
      };
      return `${mapLabel[config.channelRotateMode]}: (${r},${g},${b}) → (${tr},${tg},${tb})`;
    }
    case 'complement':
      if (config.complementChannels === 'rgb') {
        return `(255−${r}, 255−${g}, 255−${b}) = (${tr}, ${tg}, ${tb})`;
      }
      return `255−C (${config.complementChannels}): (${r},${g},${b}) → (${tr},${tg},${tb})`;
    case 'mod-mul':
      return `(${r}×${params.effectiveMultiplier}) mod 256 = ${tr} (inv m⁻¹=${params.multiplierInverse})`;
    case 'exp-neighbour':
      return `c' = (c + prev' + ${mod256(config.diffusionStrength + k)}) mod 256 → (${tr}, ${tg}, ${tb})`;
    case 'exp-behaviour':
      return `${config.behaviourRounds}-round Feistel mix → (${tr}, ${tg}, ${tb})`;
  }
}
