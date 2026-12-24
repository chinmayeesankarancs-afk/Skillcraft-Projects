import type { ImageBufferData } from '../engine/types';

export interface LoadedImageMeta {
  name: string;
  format: string;
  sizeBytes: number;
  naturalWidth: number;
  naturalHeight: number;
  processedWidth: number;
  processedHeight: number;
  wasResized: boolean;
  buffer: ImageBufferData;
  previewUrl: string;
  isSample: boolean;
}

/**
 * Max dimension kept reasonable so real-time interactive scrambling, pixel
 * inspection, and exact verification remain snappy in every browser.
 * Images within this cap stay at 100% native pixel dimensions!
 */
const MAX_PROCESSING_DIM = 900;

export function bufferToDataUrl(buffer: ImageBufferData): string {
  const canvas = document.createElement('canvas');
  canvas.width = buffer.width;
  canvas.height = buffer.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  const imageData = new ImageData(new Uint8ClampedArray(buffer.data), buffer.width, buffer.height);
  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL('image/png');
}

export function drawBufferToCanvas(canvas: HTMLCanvasElement, buffer: ImageBufferData): void {
  if (canvas.width !== buffer.width) canvas.width = buffer.width;
  if (canvas.height !== buffer.height) canvas.height = buffer.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const imageData = new ImageData(new Uint8ClampedArray(buffer.data), buffer.width, buffer.height);
  ctx.putImageData(imageData, 0, 0);
}

export function downloadBufferAsPng(buffer: ImageBufferData, filename: string): void {
  const canvas = document.createElement('canvas');
  canvas.width = buffer.width;
  canvas.height = buffer.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const imageData = new ImageData(new Uint8ClampedArray(buffer.data), buffer.width, buffer.height);
  ctx.putImageData(imageData, 0, 0);

  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, 'image/png');
}

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode the selected image.'));
    img.src = src;
  });
}

function rasterizeImage(
  img: HTMLImageElement,
  maxDim = MAX_PROCESSING_DIM
): {
  buffer: ImageBufferData;
  naturalWidth: number;
  naturalHeight: number;
  wasResized: boolean;
} {
  const naturalWidth = img.naturalWidth || img.width;
  const naturalHeight = img.naturalHeight || img.height;
  let width = naturalWidth;
  let height = naturalHeight;
  let wasResized = false;

  if (Math.max(width, height) > maxDim) {
    const ratio = maxDim / Math.max(width, height);
    width = Math.max(1, Math.round(width * ratio));
    height = Math.max(1, Math.round(height * ratio));
    wasResized = true;
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Canvas 2D context is not available in this browser.');
  ctx.clearRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);
  const imageData = ctx.getImageData(0, 0, width, height);

  return {
    buffer: {
      width,
      height,
      data: new Uint8ClampedArray(imageData.data)
    },
    naturalWidth,
    naturalHeight,
    wasResized
  };
}

export async function loadImageFromFile(file: File): Promise<LoadedImageMeta> {
  const allowed = ['image/png', 'image/jpeg', 'image/jpg'];
  const lower = file.name.toLowerCase();
  const extOk = lower.endsWith('.png') || lower.endsWith('.jpg') || lower.endsWith('.jpeg');
  if (!allowed.includes(file.type) && !extOk) {
    throw new Error('Please choose a PNG, JPG, or JPEG image file.');
  }
  if (file.size > 20 * 1024 * 1024) {
    throw new Error('Image exceeds the 20 MB browser-local limit. Please pick a smaller image.');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadHtmlImage(objectUrl);
    const { buffer, naturalWidth, naturalHeight, wasResized } = rasterizeImage(img);
    const format = file.type === 'image/png' || lower.endsWith('.png') ? 'PNG' : 'JPEG';
    return {
      name: file.name,
      format,
      sizeBytes: file.size,
      naturalWidth,
      naturalHeight,
      processedWidth: buffer.width,
      processedHeight: buffer.height,
      wasResized,
      buffer,
      previewUrl: bufferToDataUrl(buffer),
      isSample: false
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function loadImageFromSample(src: string, name: string, format: string): Promise<LoadedImageMeta> {
  const response = await fetch(src);
  if (!response.ok) {
    throw new Error(`Could not load sample image "${name}".`);
  }
  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  try {
    const img = await loadHtmlImage(objectUrl);
    // Keep sample images crisp and super responsive (cap at 560px so live experimentation feels instant)
    const { buffer, naturalWidth, naturalHeight, wasResized } = rasterizeImage(img, 560);
    return {
      name,
      format,
      sizeBytes: blob.size,
      naturalWidth,
      naturalHeight,
      processedWidth: buffer.width,
      processedHeight: buffer.height,
      wasResized,
      buffer,
      previewUrl: bufferToDataUrl(buffer),
      isSample: true
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Generates a crisp stylized "pixel-block scrambled" preview canvas for the Hero graphic
 * using the REAL loaded alpine lake image so the hero comparison genuinely demonstrates
 * reversible pixel manipulation.
 */
export function buildHeroBlockScrambledCanvas(
  canvas: HTMLCanvasElement,
  source: ImageBufferData,
  blockCount = 12
): void {
  const w = source.width;
  const h = source.height;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const srcCanvas = document.createElement('canvas');
  srcCanvas.width = w;
  srcCanvas.height = h;
  const sCtx = srcCanvas.getContext('2d');
  if (!sCtx) return;
  sCtx.putImageData(new ImageData(new Uint8ClampedArray(source.data), w, h), 0, 0);

  const cols = blockCount;
  const rows = Math.max(8, Math.round((blockCount * h) / w));
  const cellW = w / cols;
  const cellH = h / rows;

  // Deterministic permutation of block positions + modular color shifts
  const indices: number[] = [];
  for (let i = 0; i < cols * rows; i++) indices.push(i);
  let seed = 0x51a7c9;
  const nextRand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const dstIdx = r * cols + c;
      const srcIdx = indices[dstIdx];
      const sr = Math.floor(srcIdx / cols);
      const sc = srcIdx % cols;

      const sx = Math.floor(sc * cellW);
      const sy = Math.floor(sr * cellH);
      const sw = Math.ceil(cellW);
      const sh = Math.ceil(cellH);

      const dx = Math.floor(c * cellW);
      const dy = Math.floor(r * cellH);

      const block = sCtx.getImageData(sx, sy, Math.max(1, sw), Math.max(1, sh));
      const d = block.data;
      const avgShift = Math.floor(nextRand() * 140) - 40;
      const mode = dstIdx % 4;
      let tr = 0;
      let tg = 0;
      let tb = 0;
      const count = d.length / 4;
      for (let p = 0; p < d.length; p += 4) {
        tr += d[p];
        tg += d[p + 1];
        tb += d[p + 2];
      }
      let rr = Math.round(tr / count);
      let gg = Math.round(tg / count);
      let bb = Math.round(tb / count);
      if (mode === 1) {
        [rr, gg, bb] = [bb, rr, gg];
      } else if (mode === 2) {
        rr = (rr + 75 + avgShift) & 255;
        gg = (gg + 22 + avgShift) & 255;
        bb = (bb + 130 + avgShift) & 255;
      } else {
        rr = (rr + 38 + avgShift) & 255;
        gg = (gg + 60 + avgShift) & 255;
        bb = (bb + 18 + avgShift) & 255;
      }
      ctx.fillStyle = `rgb(${rr}, ${gg}, ${bb})`;
      ctx.fillRect(dx, dy, Math.ceil(cellW), Math.ceil(cellH));

      // Subtle inner bevel for crisp mosaic look matching reference hero
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.lineWidth = 1;
      ctx.strokeRect(dx + 0.5, dy + 0.5, Math.ceil(cellW) - 1, Math.ceil(cellH) - 1);
    }
  }
}
