import type {
  ChannelRotateMode,
  ColorOpId,
  ComplementChannels,
  DiagonalMode,
  MirrorAxis,
  OptionMeta,
  RearrangementId,
  RotationSelection,
  SampleImageItem,
  SpiralDirection
} from './types';

export const REARRANGEMENT_META: OptionMeta<RearrangementId>[] = [
  {
    id: 'mirror',
    label: 'Mirror Swapping',
    description: 'Reverses pixel positions horizontally, vertically, or both to create a mirrored arrangement.',
    shortTag: 'Self-Inverse',
    didYouKnow: 'Mirror swapping is an involution — applying the exact same flip twice brings every pixel straight back home.'
  },
  {
    id: 'diagonal',
    label: 'Diagonal Swapping',
    description: 'Rearranges pixel positions along diagonal lines or slanted shears across the image.',
    shortTag: 'Spatial',
    didYouKnow: 'Diagonal shearing resembles the classic Arnold Cat Map used in chaos-based image scrambling experiments.'
  },
  {
    id: 'spiral',
    label: 'Spiral Rearrangement',
    description: 'Reorders pixels following an inward spiral traversal path from the edges toward the center.',
    shortTag: 'Traversal',
    didYouKnow: 'Spiral indexing breaks up flat horizontal and vertical shapes by wrapping rows into concentric rings.'
  },
  {
    id: 'rotate-rc',
    label: 'Row and Column Rotation',
    description: 'Circularly shifts rows sideways and columns vertically so edges wrap around the opposite side.',
    shortTag: 'Cyclic Shift',
    didYouKnow: 'Combining row shifts with column shifts creates a woven plaid scramble — reversing them must happen in the opposite order!'
  },
  {
    id: 'none',
    label: 'No Rearrangement',
    description: 'Keeps every pixel at its original coordinates so you can isolate colour mathematics alone.',
    shortTag: 'Baseline',
    didYouKnow: 'Without moving pixels, image outlines stay visible — showing why real ciphers combine both confusion and diffusion.'
  },
  {
    id: 'exp-edge-aware',
    label: 'Edge-Aware Rearrangement',
    description: 'Detects high-contrast edges using fixed anchor pixels and scrambles only those detailed regions.',
    shortTag: 'Experimental',
    isExperimental: true,
    didYouKnow: 'This experimental cipher keeps checkerboard anchor pixels untouched so decryption recalculates the exact same edge map!'
  }
];

export const COLOR_OP_META: OptionMeta<ColorOpId>[] = [
  {
    id: 'mod-add',
    label: 'Modular Addition',
    description: 'Adds a selected value to each colour channel while keeping the result within the 0–255 range.',
    shortTag: 'mod 256',
    didYouKnow: 'Because RGB channels wrap around 256 (like a clock with 256 hours), adding 40 and subtracting 40 restores every value exactly.'
  },
  {
    id: 'mod-sub',
    label: 'Modular Subtraction',
    description: 'Subtracts a selected value from each colour channel, wrapping below 0 back around to 255.',
    shortTag: 'mod 256',
    didYouKnow: 'Modular subtraction is the exact mirror image of modular addition — shifting colours backward around the 8-bit wheel.'
  },
  {
    id: 'channel-rotate',
    label: 'RGB Channel Rotation',
    description: 'Changes the order of red, green and blue channels to produce a dramatic colour shift.',
    shortTag: 'Permutation',
    didYouKnow: 'Rotating RGB channels leaves brightness structure recognizable while turning warm skin tones or orange fur vivid cyan or violet.'
  },
  {
    id: 'complement',
    label: 'Colour Complement',
    description: 'Replaces each channel value C with 255 − C, creating a photographic negative effect.',
    shortTag: '255 − C',
    didYouKnow: 'Colour complement is its own inverse: 255 − (255 − C) always simplifies straight back to C with zero rounding error.'
  },
  {
    id: 'mod-mul',
    label: 'Reversible Multiplication',
    description: 'Multiplies each RGB value by an odd coprime number modulo 256 so a unique inverse exists.',
    shortTag: 'Number Theory',
    didYouKnow: 'Even multipliers destroy information mod 256 because two inputs map to the same output — only odd numbers have modular inverses!'
  },
  {
    id: 'none',
    label: 'No Colour Change',
    description: 'Leaves red, green and blue values untouched so you can study pixel rearrangement alone.',
    shortTag: 'Baseline',
    didYouKnow: 'Even with unchanged RGB values, pure pixel rearrangement can make an image unreadable while keeping its colour histogram identical.'
  },
  {
    id: 'exp-neighbour',
    label: 'Neighbour-Dependent Transform',
    description: 'Modifies each pixel using the previous transformed pixel value, creating a chained diffusion effect.',
    shortTag: 'Experimental',
    isExperimental: true,
    didYouKnow: 'Chained neighbour diffusion mimics Cipher Block Chaining (CBC) — changing a single pixel cascades across every pixel after it.'
  },
  {
    id: 'exp-behaviour',
    label: 'Pixel Behaviour Mapping',
    description: 'Runs a reversible cross-channel mixing round so each colour responds to the brightness of the other two.',
    shortTag: 'Experimental',
    isExperimental: true,
    didYouKnow: 'By updating one channel at a time using the other two, every step remains mathematically invertible like a miniature Feistel network.'
  }
];

export const MIRROR_AXIS_OPTIONS: Array<{ id: MirrorAxis; label: string; description: string }> = [
  { id: 'horizontal', label: 'Horizontal Flip', description: 'Swaps left and right sides across the vertical center line.' },
  { id: 'vertical', label: 'Vertical Flip', description: 'Swaps top and bottom halves upside down.' },
  { id: 'both', label: 'Both Axes (180°)', description: 'Mirrors both horizontally and vertically, rotating the image 180°.' }
];

export const DIAGONAL_MODE_OPTIONS: Array<{ id: DiagonalMode; label: string; description: string }> = [
  { id: 'anti-diagonal', label: 'Anti-Diagonal Flip', description: 'Reverses pixel order inside each slanted bottom-left to top-right diagonal.' },
  { id: 'diagonal-scan', label: 'Diagonal Scan Reorder', description: 'Repacks pixels row-by-row onto an anti-diagonal traversal pattern.' },
  { id: 'diagonal-shear', label: 'Diagonal Shear Bands', description: 'Slides pixels along wrapped diagonal bands for strong visual scrambling.' }
];

export const SPIRAL_DIRECTION_OPTIONS: Array<{ id: SpiralDirection; label: string; description: string }> = [
  { id: 'clockwise', label: 'Clockwise Inward', description: 'Winds from top-left toward the center going right, down, left, up.' },
  { id: 'counter-clockwise', label: 'Counter-Clockwise', description: 'Winds from top-left toward the center going down, right, up, left.' }
];

export const ROTATION_SELECTION_OPTIONS: Array<{ id: RotationSelection; label: string; description: string }> = [
  { id: 'passcode-varied', label: 'Varied per Line', description: 'Shifts each row and column by its own deterministic offset for maximum mixing.' },
  { id: 'all', label: 'All Rows & Columns', description: 'Applies the same uniform circular shift to every row and column.' },
  { id: 'even', label: 'Even Lines Only', description: 'Rotates only even-indexed rows and columns, creating striped offsets.' },
  { id: 'odd', label: 'Odd Lines Only', description: 'Rotates only odd-indexed rows and columns while even lines stay anchored.' }
];

export const CHANNEL_ROTATE_OPTIONS: Array<{ id: ChannelRotateMode; label: string; description: string }> = [
  { id: 'rgb-right', label: 'Rotate Right (B→R→G)', description: 'Moves Red into Green, Green into Blue, and wraps Blue into Red.' },
  { id: 'rgb-left', label: 'Rotate Left (G→R→B)', description: 'Moves Green into Red, Blue into Green, and wraps Red into Blue.' },
  { id: 'swap-rb', label: 'Swap Red & Blue', description: 'Trades warm red tones with cool blue tones while keeping green fixed.' },
  { id: 'swap-rg', label: 'Swap Red & Green', description: 'Trades red and green intensities while leaving blue unchanged.' },
  { id: 'swap-gb', label: 'Swap Green & Blue', description: 'Trades green and blue intensities while keeping red fixed.' }
];

export const COMPLEMENT_OPTIONS: Array<{ id: ComplementChannels; label: string; description: string }> = [
  { id: 'rgb', label: 'All RGB Channels', description: 'Inverts Red, Green and Blue together for a full photographic negative.' },
  { id: 'r-only', label: 'Red Channel Only', description: 'Inverts only the Red channel, shifting shadows toward cyan.' },
  { id: 'g-only', label: 'Green Channel Only', description: 'Inverts only the Green channel, tinting tones toward magenta.' },
  { id: 'b-only', label: 'Blue Channel Only', description: 'Inverts only the Blue channel, turning blues into golden yellows.' }
];

export const SAMPLE_IMAGES: SampleImageItem[] = [
  {
    id: 'tabby-cat',
    name: 'Tabby Cat',
    description: 'Warm portrait with fine fur detail',
    src: '/samples/tabby-cat.jpg',
    format: 'JPEG'
  },
  {
    id: 'alpine-lake',
    name: 'Alpine Lake',
    description: 'High-contrast mountain reflection',
    src: '/samples/alpine-lake.jpg',
    format: 'JPEG'
  },
  {
    id: 'pink-flower',
    name: 'Pink Cosmos',
    description: 'Vibrant macro petals and green bokeh',
    src: '/samples/pink-flower.jpg',
    format: 'JPEG'
  },
  {
    id: 'cyan-city',
    name: 'Cyan Skyline',
    description: 'Illuminated harbour towers at night',
    src: '/samples/cyan-city.jpg',
    format: 'JPEG'
  }
];
