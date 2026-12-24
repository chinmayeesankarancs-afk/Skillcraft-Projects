export type RearrangementId =
  | 'none'
  | 'mirror'
  | 'diagonal'
  | 'spiral'
  | 'rotate-rc'
  | 'exp-edge-aware';

export type ColorOpId =
  | 'none'
  | 'mod-add'
  | 'mod-sub'
  | 'channel-rotate'
  | 'complement'
  | 'mod-mul'
  | 'exp-neighbour'
  | 'exp-behaviour';

export type MirrorAxis = 'horizontal' | 'vertical' | 'both';
export type DiagonalMode = 'anti-diagonal' | 'diagonal-scan' | 'diagonal-shear';
export type SpiralDirection = 'clockwise' | 'counter-clockwise';
export type RotationSelection = 'all' | 'even' | 'odd' | 'passcode-varied';
export type ChannelRotateMode = 'rgb-right' | 'rgb-left' | 'swap-rb' | 'swap-rg' | 'swap-gb';
export type ComplementChannels = 'rgb' | 'r-only' | 'g-only' | 'b-only';

export interface TransformConfig {
  rearrangement: RearrangementId;
  colorOp: ColorOpId;
  passcode: string;
  // Rearrangement parameters
  mirrorAxis: MirrorAxis;
  diagonalMode: DiagonalMode;
  diagonalStrength: number; // 1..15 for shear
  spiralDirection: SpiralDirection;
  spiralShift: number; // integer shift percentage or steps
  rowShift: number; // -200..200
  colShift: number; // -200..200
  rotationSelection: RotationSelection;
  edgeThreshold: number; // 5..120 for experimental edge-aware rearrangement
  // Color op parameters
  modOffset: number; // 0..255
  channelRotateMode: ChannelRotateMode;
  complementChannels: ComplementChannels;
  multiplier: number; // odd integer 1..255
  diffusionStrength: number; // 0..255 extra key byte for neighbour-dependent
  behaviourRounds: number; // 1..4 for pixel behaviour mapping
}

export const DEFAULT_CONFIG: TransformConfig = {
  rearrangement: 'mirror',
  colorOp: 'mod-add',
  passcode: '',
  mirrorAxis: 'horizontal',
  diagonalMode: 'anti-diagonal',
  diagonalStrength: 3,
  spiralDirection: 'clockwise',
  spiralShift: 25,
  rowShift: 28,
  colShift: 18,
  rotationSelection: 'passcode-varied',
  edgeThreshold: 28,
  modOffset: 42,
  channelRotateMode: 'rgb-right',
  complementChannels: 'rgb',
  multiplier: 7,
  diffusionStrength: 17,
  behaviourRounds: 1
};

export interface ImageBufferData {
  width: number;
  height: number;
  data: Uint8ClampedArray;
}

export interface TransformStats {
  durationMs: number;
  totalPixels: number;
  changedPixels: number;
  avgChannelDelta: number;
  meanBrightnessBefore: number;
  meanBrightnessAfter: number;
  edgeSwapCount?: number;
}

export interface TransformOutput {
  image: ImageBufferData;
  /** For each original pixel index i, dstMap[i] = destination index after rearrangement. */
  dstMap: Int32Array;
  /** For each transformed pixel index j, srcMap[j] = original pixel index before rearrangement. */
  srcMap: Int32Array;
  effectiveOffset: number;
  effectiveMultiplier: number;
  multiplierInverse: number;
  passcodeSeed: number;
  stats: TransformStats;
}

export interface VerificationResult {
  exactMatch: boolean;
  totalPixels: number;
  differingPixels: number;
  maxChannelError: number;
  meanChannelError: number;
  matchPercentage: number;
  durationMs: number;
}

export interface PixelInspectionInfo {
  viewSource: 'original' | 'transformed';
  originalX: number;
  originalY: number;
  transformedX: number;
  transformedY: number;
  originalRGBA: [number, number, number, number];
  transformedRGBA: [number, number, number, number];
  rearrangementName: string;
  colorOpName: string;
  positionChanged: boolean;
  positionFormula: string;
  colorFormula: string;
  alphaNote?: string;
}

export interface SampleImageItem {
  id: string;
  name: string;
  description: string;
  src: string;
  format: string;
}

export interface OptionMeta<T extends string = string> {
  id: T;
  label: string;
  description: string;
  shortTag?: string;
  isExperimental?: boolean;
  didYouKnow: string;
}
