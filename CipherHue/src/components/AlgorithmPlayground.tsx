import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  FlaskConical,
  RefreshCw,
  Scale,
  SlidersHorizontal
} from 'lucide-react';
import { COLOR_OP_META, REARRANGEMENT_META } from '../engine/catalog';
import { computeHistogram, decryptImage, encryptImage, verifyExactMatch } from '../engine/pipeline';
import { DEFAULT_CONFIG } from '../engine/types';
import type { ColorOpId, ImageBufferData, RearrangementId, TransformConfig } from '../engine/types';
import { drawBufferToCanvas } from '../utils/imageIO';
import type { LoadedImageMeta } from '../utils/imageIO';
import { OptionSelect } from './OptionSelect';

interface AlgorithmPlaygroundProps {
  sourceImage: LoadedImageMeta | null;
}

interface SlotState {
  rearrangement: RearrangementId;
  colorOp: ColorOpId;
  modOffset: number;
}

function HistogramChart({ data }: { data: { r: number[]; g: number[]; b: number[] } }) {
  const buildPath = (values: number[]) => {
    const w = 240;
    const h = 50;
    return values
      .map((v, i) => {
        const x = (i / (values.length - 1)) * w;
        const y = h - v * (h - 6) - 3;
        return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  };

  return (
    <svg viewBox="0 0 240 50" className="histogram-svg" preserveAspectRatio="none" aria-label="RGB distribution histogram">
      <path d={buildPath(data.r)} fill="none" stroke="rgba(248, 113, 113, 0.85)" strokeWidth="1.6" />
      <path d={buildPath(data.g)} fill="none" stroke="rgba(52, 211, 153, 0.85)" strokeWidth="1.6" />
      <path d={buildPath(data.b)} fill="none" stroke="rgba(56, 189, 248, 0.9)" strokeWidth="1.6" />
    </svg>
  );
}

export function AlgorithmPlayground({ sourceImage }: AlgorithmPlaygroundProps) {
  const [slotA, setSlotA] = useState<SlotState>({
    rearrangement: 'spiral',
    colorOp: 'channel-rotate',
    modOffset: 54
  });
  const [slotB, setSlotB] = useState<SlotState>({
    rearrangement: 'rotate-rc',
    colorOp: 'exp-neighbour',
    modOffset: 42
  });
  const [passcode, setPasscode] = useState('lab-demo');
  const [showRestored, setShowRestored] = useState(false);

  const canvasARef = useRef<HTMLCanvasElement | null>(null);
  const canvasBRef = useRef<HTMLCanvasElement | null>(null);

  const configA: TransformConfig = useMemo(
    () => ({
      ...DEFAULT_CONFIG,
      rearrangement: slotA.rearrangement,
      colorOp: slotA.colorOp,
      modOffset: slotA.modOffset,
      passcode
    }),
    [slotA, passcode]
  );

  const configB: TransformConfig = useMemo(
    () => ({
      ...DEFAULT_CONFIG,
      rearrangement: slotB.rearrangement,
      colorOp: slotB.colorOp,
      modOffset: slotB.modOffset,
      passcode
    }),
    [slotB, passcode]
  );

  const results = useMemo(() => {
    if (!sourceImage) return null;
    const outA = encryptImage(sourceImage.buffer, configA);
    const outB = encryptImage(sourceImage.buffer, configB);
    const histA = computeHistogram(outA.image);
    const histB = computeHistogram(outB.image);

    let restA: ImageBufferData | null = null;
    let restB: ImageBufferData | null = null;
    let verifyA = null;
    let verifyB = null;

    if (showRestored) {
      const t0 = performance.now();
      restA = decryptImage(outA.image, configA);
      verifyA = verifyExactMatch(sourceImage.buffer, restA, performance.now() - t0);

      const t1 = performance.now();
      restB = decryptImage(outB.image, configB);
      verifyB = verifyExactMatch(sourceImage.buffer, restB, performance.now() - t1);
    }

    return { outA, outB, histA, histB, restA, restB, verifyA, verifyB };
  }, [sourceImage, configA, configB, showRestored]);

  useEffect(() => {
    if (!results) return;
    if (canvasARef.current) {
      drawBufferToCanvas(
        canvasARef.current,
        showRestored && results.restA ? results.restA : results.outA.image
      );
    }
    if (canvasBRef.current) {
      drawBufferToCanvas(
        canvasBRef.current,
        showRestored && results.restB ? results.restB : results.outB.image
      );
    }
  }, [results, showRestored]);

  const metaRearrA = REARRANGEMENT_META.find((m) => m.id === slotA.rearrangement);
  const metaColorA = COLOR_OP_META.find((m) => m.id === slotA.colorOp);
  const metaRearrB = REARRANGEMENT_META.find((m) => m.id === slotB.rearrangement);
  const metaColorB = COLOR_OP_META.find((m) => m.id === slotB.colorOp);

  return (
    <section id="playground" className="section-band section-anchor" aria-label="Algorithm Playground">
      <div className="container">
        <div className="section-header">
          <div className="section-eyebrow">
            <Scale size={14} />
            <span>Side-by-Side Comparison</span>
          </div>
          <h2 className="section-title">Algorithm Playground</h2>
          <p className="section-subtitle">
            Run two different transformation combinations on the exact same image to compare their
            visual scrambling, RGB histogram spread, speed, and exact mathematical reversibility.
          </p>
        </div>

        <div className="glass-panel playground-panel">
          <div className="playground-toolbar">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>
                Shared Comparison Passcode:
              </span>
              <input
                type="text"
                aria-label="Shared comparison passcode"
                className="text-input"
                style={{ width: 190, paddingLeft: 12 }}
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Optional passcode"
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                className={showRestored ? 'btn-secondary' : 'btn-primary'}
                style={{ padding: '10px 18px', fontSize: 13.5 }}
                onClick={() => setShowRestored((prev) => !prev)}
                disabled={!sourceImage}
              >
                <RefreshCw size={15} />
                <span>{showRestored ? 'Show Transformed Outputs' : 'Reverse & Verify Both'}</span>
              </button>
            </div>
          </div>

          <p className="param-help" style={{ marginTop: -8 }}>
            Both slots read your currently active Encryption Lab image ({sourceImage ? sourceImage.name : 'none loaded'}).
            Toggle <strong>Reverse &amp; Verify Both</strong> to invert both algorithms live and confirm exact pixel restoration.
          </p>

          <div className="playground-grid">
            {/* SLOT A */}
            <div className="playground-slot">
              <div className="slot-header">
                <span className="slot-badge">
                  <FlaskConical size={15} />
                  Method A
                </span>
                {showRestored && results?.verifyA && (
                  <span
                    className="stats-chip"
                    style={{
                      color: results.verifyA.exactMatch ? '#5eead4' : '#fcd34d',
                      borderColor: results.verifyA.exactMatch
                        ? 'rgba(52,211,153,0.45)'
                        : 'rgba(251,191,36,0.45)'
                    }}
                  >
                    <CheckCircle2 size={12} />
                    {results.verifyA.exactMatch ? 'Exact Match' : `${results.verifyA.differingPixels} diff`}
                  </span>
                )}
              </div>

              <div className="slot-canvas-wrap">
                <canvas ref={canvasARef} aria-label="Algorithm A preview output" />
              </div>

              <OptionSelect<RearrangementId>
                id="pg-a-rearr"
                value={slotA.rearrangement}
                options={REARRANGEMENT_META}
                onChange={(next) => setSlotA((s) => ({ ...s, rearrangement: next }))}
                icon={SlidersHorizontal}
                ariaLabel="Method A pixel rearrangement"
              />
              <OptionSelect<ColorOpId>
                id="pg-a-color"
                value={slotA.colorOp}
                options={COLOR_OP_META}
                onChange={(next) => setSlotA((s) => ({ ...s, colorOp: next }))}
                icon={SlidersHorizontal}
                ariaLabel="Method A colour operation"
              />

              {results && (
                <>
                  <div className="slot-metrics-grid">
                    <div className="metric-box">
                      <div className="metric-label">Changed Pixels</div>
                      <div className="metric-value">
                        {((results.outA.stats.changedPixels / results.outA.stats.totalPixels) * 100).toFixed(1)}%
                      </div>
                    </div>
                    <div className="metric-box">
                      <div className="metric-label">Avg ΔRGB</div>
                      <div className="metric-value">{results.outA.stats.avgChannelDelta.toFixed(1)}</div>
                    </div>
                    <div className="metric-box">
                      <div className="metric-label">Render Time</div>
                      <div className="metric-value">{results.outA.stats.durationMs.toFixed(1)} ms</div>
                    </div>
                  </div>
                  <div className="histogram-bar-wrap">
                    <span className="param-help">
                      RGB Channel Distribution · {metaRearrA?.label} + {metaColorA?.label}
                    </span>
                    <HistogramChart data={results.histA} />
                  </div>
                </>
              )}
            </div>

            {/* SLOT B */}
            <div className="playground-slot">
              <div className="slot-header">
                <span className="slot-badge b">
                  <FlaskConical size={15} />
                  Method B
                </span>
                {showRestored && results?.verifyB && (
                  <span
                    className="stats-chip"
                    style={{
                      color: results.verifyB.exactMatch ? '#5eead4' : '#fcd34d',
                      borderColor: results.verifyB.exactMatch
                        ? 'rgba(52,211,153,0.45)'
                        : 'rgba(251,191,36,0.45)'
                    }}
                  >
                    <CheckCircle2 size={12} />
                    {results.verifyB.exactMatch ? 'Exact Match' : `${results.verifyB.differingPixels} diff`}
                  </span>
                )}
              </div>

              <div className="slot-canvas-wrap">
                <canvas ref={canvasBRef} aria-label="Algorithm B preview output" />
              </div>

              <OptionSelect<RearrangementId>
                id="pg-b-rearr"
                value={slotB.rearrangement}
                options={REARRANGEMENT_META}
                onChange={(next) => setSlotB((s) => ({ ...s, rearrangement: next }))}
                icon={SlidersHorizontal}
                ariaLabel="Method B pixel rearrangement"
              />
              <OptionSelect<ColorOpId>
                id="pg-b-color"
                value={slotB.colorOp}
                options={COLOR_OP_META}
                onChange={(next) => setSlotB((s) => ({ ...s, colorOp: next }))}
                icon={SlidersHorizontal}
                ariaLabel="Method B colour operation"
              />

              {results && (
                <>
                  <div className="slot-metrics-grid">
                    <div className="metric-box">
                      <div className="metric-label">Changed Pixels</div>
                      <div className="metric-value">
                        {((results.outB.stats.changedPixels / results.outB.stats.totalPixels) * 100).toFixed(1)}%
                      </div>
                    </div>
                    <div className="metric-box">
                      <div className="metric-label">Avg ΔRGB</div>
                      <div className="metric-value">{results.outB.stats.avgChannelDelta.toFixed(1)}</div>
                    </div>
                    <div className="metric-box">
                      <div className="metric-label">Render Time</div>
                      <div className="metric-value">{results.outB.stats.durationMs.toFixed(1)} ms</div>
                    </div>
                  </div>
                  <div className="histogram-bar-wrap">
                    <span className="param-help">
                      RGB Channel Distribution · {metaRearrB?.label} + {metaColorB?.label}
                    </span>
                    <HistogramChart data={results.histB} />
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
