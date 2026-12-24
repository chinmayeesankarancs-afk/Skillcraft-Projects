import { useEffect, useRef } from 'react';
import { Activity, Info, Lightbulb, Search } from 'lucide-react';
import { COLOR_OP_META, REARRANGEMENT_META } from '../engine/catalog';
import { rgbToHex } from '../engine/mathUtils';
import type { ImageBufferData, PixelInspectionInfo, TransformConfig } from '../engine/types';

interface PixelInspectorProps {
  image: ImageBufferData | null;
  inspection: PixelInspectionInfo | null;
  config: TransformConfig;
  effectiveOffset: number;
  effectiveMultiplier: number;
  multiplierInverse: number;
  hasTransformed: boolean;
}

export function PixelInspector({
  image,
  inspection,
  config,
  effectiveOffset,
  effectiveMultiplier,
  multiplierInverse,
  hasTransformed
}: PixelInspectorProps) {
  const zoomCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = zoomCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 112;
    canvas.width = size;
    canvas.height = size;
    ctx.clearRect(0, 0, size, size);

    if (!image || !inspection) {
      ctx.fillStyle = '#071222';
      ctx.fillRect(0, 0, size, size);
      return;
    }

    const grid = 9; // 9x9 pixel neighborhood
    const half = Math.floor(grid / 2);
    const cell = size / grid;
    const cx = inspection.viewSource === 'original' ? inspection.originalX : inspection.transformedX;
    const cy = inspection.viewSource === 'original' ? inspection.originalY : inspection.transformedY;

    for (let gy = 0; gy < grid; gy++) {
      for (let gx = 0; gx < grid; gx++) {
        const px = cx + (gx - half);
        const py = cy + (gy - half);

        if (px < 0 || py < 0 || px >= image.width || py >= image.height) {
          ctx.fillStyle = '#071222';
        } else {
          const i = (py * image.width + px) * 4;
          const r = image.data[i];
          const g = image.data[i + 1];
          const b = image.data[i + 2];
          const a = image.data[i + 3] / 255;
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${a})`;
        }

        ctx.fillRect(gx * cell, gy * cell, Math.ceil(cell), Math.ceil(cell));
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.lineWidth = 0.75;
        ctx.strokeRect(gx * cell, gy * cell, cell, cell);
      }
    }

    // Highlight exact target pixel in center
    ctx.strokeStyle = '#4df8e3';
    ctx.lineWidth = 2;
    ctx.strokeRect(half * cell + 1, half * cell + 1, cell - 2, cell - 2);
  }, [image, inspection]);

  const rearrMeta = REARRANGEMENT_META.find((m) => m.id === config.rearrangement);
  const colorMeta = COLOR_OP_META.find((m) => m.id === config.colorOp);

  const didYouKnowText =
    config.colorOp !== 'none' && colorMeta
      ? colorMeta.didYouKnow
      : rearrMeta?.didYouKnow ??
        'Pixel manipulation powers image encryption, digital watermarking, steganography, and even glitch art!';

  const origRGB = inspection?.originalRGBA;
  const transRGB = inspection?.transformedRGBA;

  return (
    <aside
      className="glass-panel inspector-panel"
      data-tour="inspector"
      aria-label="Pixel inspection panel"
    >
      <div className="inspector-header">
        <div className="inspector-title-wrap">
          <span className="inspector-icon" aria-hidden="true">
            <Activity size={20} />
          </span>
          <h2 className="inspector-title">What&apos;s Happening?</h2>
        </div>
        {inspection && (
          <span className="inspector-source-tag">
            {inspection.viewSource === 'original' ? 'Original' : 'Encrypted'}
          </span>
        )}
      </div>

      <div className="inspector-top-grid">
        <div className="zoom-frame" title="9×9 magnified pixel neighborhood">
          <canvas ref={zoomCanvasRef} aria-label="Magnified pixel grid preview" />
          <span className="zoom-loupe-badge" aria-hidden="true">
            <Search size={12} />
          </span>
        </div>

        <div className="inspector-readout">
          {inspection && origRGB && transRGB ? (
            <>
              <div>
                <div className="coord-line">
                  Pixel <span>({inspection.originalX}, {inspection.originalY})</span>
                </div>
                {inspection.positionChanged && (
                  <div className="coord-sub">
                    → moved to ({inspection.transformedX}, {inspection.transformedY})
                  </div>
                )}
              </div>

              <div className="rgb-block">
                <div className="rgb-label">
                  <span>Original RGB</span>
                  <span
                    className="rgb-swatch"
                    style={{ backgroundColor: rgbToHex(origRGB[0], origRGB[1], origRGB[2]) }}
                  />
                </div>
                <div className="rgb-dots-row">
                  <span className="dot-r" />
                  <span className="dot-g" />
                  <span className="dot-b" />
                  <span>
                    ({origRGB[0]}, {origRGB[1]}, {origRGB[2]})
                  </span>
                </div>
              </div>

              <div className="rgb-block">
                <div className="rgb-label">
                  <span>{hasTransformed ? 'Transformed RGB' : 'Preview RGB'}</span>
                  <span
                    className="rgb-swatch"
                    style={{ backgroundColor: rgbToHex(transRGB[0], transRGB[1], transRGB[2]) }}
                  />
                </div>
                <div className="rgb-dots-row">
                  <span className="dot-r" />
                  <span className="dot-g" />
                  <span className="dot-b" />
                  <span>
                    ({transRGB[0]}, {transRGB[1]}, {transRGB[2]})
                  </span>
                </div>
              </div>
            </>
          ) : (
            <div style={{ fontSize: 12.2, color: 'var(--text-muted)', lineHeight: 1.45 }}>
              Hover or click any pixel in the Original or Transformed image to inspect its exact
              coordinates and RGB math.
            </div>
          )}
        </div>
      </div>

      <div className="inspector-divider" />

      <div className="inspector-info-block">
        <div className="inspector-info-heading">
          <Info size={15} color="var(--cyan-300)" />
          <span>Transformation Info</span>
        </div>

        <dl className="inspector-kv">
          <dt>Method:</dt>
          <dd>{rearrMeta?.label ?? config.rearrangement}</dd>
          <dt>Operation:</dt>
          <dd>{colorMeta?.label ?? config.colorOp}</dd>
          {(config.colorOp === 'mod-add' || config.colorOp === 'mod-sub') && (
            <>
              <dt>Offset:</dt>
              <dd className="mono">
                {config.colorOp === 'mod-add' ? '+' : '−'}
                {effectiveOffset} (mod 256)
              </dd>
            </>
          )}
          {config.colorOp === 'mod-mul' && (
            <>
              <dt>Factor:</dt>
              <dd className="mono">
                ×{effectiveMultiplier} (inv ×{multiplierInverse})
              </dd>
            </>
          )}
          {config.passcode.trim() && (
            <>
              <dt>Passcode:</dt>
              <dd className="mono">Applied (deterministic)</dd>
            </>
          )}
        </dl>

        {inspection && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 4 }}>
            <div className="formula-box">
              <div style={{ color: 'var(--text-dim)', fontSize: 10, marginBottom: 2 }}>
                POSITION MAPPING
              </div>
              {inspection.positionFormula}
            </div>
            <div className="formula-box">
              <div style={{ color: 'var(--text-dim)', fontSize: 10, marginBottom: 2 }}>
                COLOUR MATH
              </div>
              {inspection.colorFormula}
              {inspection.alphaNote && (
                <div style={{ color: '#94a3b8', fontSize: 10, marginTop: 3 }}>
                  {inspection.alphaNote}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="did-you-know-card">
        <span className="dyk-icon" aria-hidden="true">
          <Lightbulb size={18} />
        </span>
        <div>
          <div className="dyk-title">Did you know?</div>
          <p className="dyk-text">{didYouKnowText}</p>
        </div>
      </div>
    </aside>
  );
}
