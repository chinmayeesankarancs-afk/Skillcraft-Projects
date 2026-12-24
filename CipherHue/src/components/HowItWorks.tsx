import { useState } from 'react';
import { ArrowRight, Layers, RefreshCw } from 'lucide-react';

const STEPS = [
  {
    num: '1',
    title: 'An image is made of pixels',
    desc: 'Every digital picture is a rectangular grid of tiny square dots arranged by (X, Y) coordinates.'
  },
  {
    num: '2',
    title: 'Pixels store RGB values',
    desc: 'Each pixel holds three integers from 0 to 255 representing Red, Green, and Blue light intensity.'
  },
  {
    num: '3',
    title: 'Rearrangement moves positions',
    desc: 'Algorithms like Mirror, Spiral, or Row/Column Rotation swap where each pixel sits inside the grid.'
  },
  {
    num: '4',
    title: 'Math changes RGB values',
    desc: 'Modular addition, complement (255−C), or odd multiplication transforms colours inside the 0–255 wheel.'
  },
  {
    num: '5',
    title: 'Inverses rebuild the original',
    desc: 'Applying the exact reverse operations in opposite order restores every pixel identically with zero loss.'
  }
];

// A crisp 4x4 sample tile for the interactive mini-demo
const BASE_GRID: Array<[number, number, number]> = [
  [18, 92, 138], [32, 132, 178], [56, 178, 206], [108, 232, 224],
  [24, 118, 152], [44, 168, 188], [90, 212, 214], [186, 248, 236],
  [120, 72, 182], [176, 82, 156], [238, 120, 126], [248, 178, 108],
  [54, 46, 118], [96, 62, 142], [192, 92, 124], [244, 152, 92]
];

export function HowItWorks() {
  const [stage, setStage] = useState<'original' | 'mirrored' | 'shifted' | 'restored'>('original');
  const shift = 65;

  const displayedGrid = BASE_GRID.map((_, idx) => {
    const row = Math.floor(idx / 4);
    const col = idx % 4;
    const srcIdx = stage === 'mirrored' || stage === 'shifted' ? row * 4 + (3 - col) : idx;
    let [r, g, b] = BASE_GRID[srcIdx];
    if (stage === 'shifted') {
      r = (r + shift) & 255;
      g = (g + shift) & 255;
      b = (b + shift) & 255;
    }
    return { r, g, b, srcIdx };
  });

  const stageExplanation: Record<typeof stage, string> = {
    original: 'Starting 4×4 pixel grid showing each square’s original index and colour.',
    mirrored: 'Step A (Rearrangement): Each row is reversed horizontally — pixel #0 swaps with pixel #3.',
    shifted: 'Step B (Colour Math): Every RGB channel adds +65 modulo 256, transforming the palette.',
    restored: 'Step C (Exact Inverse): Subtracting 65 mod 256 and flipping rows back restores all 16 pixels identically.'
  };

  return (
    <section id="how-it-works" className="section-band section-anchor" aria-label="How It Works">
      <div className="container">
        <div className="section-header">
          <div className="section-eyebrow">
            <Layers size={14} />
            <span>Step-by-Step Science</span>
          </div>
          <h2 className="section-title">How It Works</h2>
          <p className="section-subtitle">
            Follow the five-stage lifecycle of a reversible image transformation — then step through
            our miniature 4×4 pixel grid to watch the numbers change and come right back.
          </p>
        </div>

        <div className="how-steps-grid">
          {STEPS.map((s) => (
            <article key={s.num} className="glass-card how-step-card">
              <span className="how-step-badge">{s.num}</span>
              <h3>{s.title}</h3>
              <p>{s.desc}</p>
            </article>
          ))}
        </div>

        <div className="glass-panel mini-demo-panel">
          <div>
            <h3 style={{ fontSize: 20, marginBottom: 8 }}>Interactive 4×4 Pixel Walk-Through</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.55, marginBottom: 16 }}>
              {stageExplanation[stage]}
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <button
                type="button"
                className={`segmented-btn${stage === 'original' ? ' active' : ''}`}
                style={{ padding: '9px 13px' }}
                onClick={() => setStage('original')}
              >
                1. Original
              </button>
              <button
                type="button"
                className={`segmented-btn${stage === 'mirrored' ? ' active' : ''}`}
                style={{ padding: '9px 13px' }}
                onClick={() => setStage('mirrored')}
              >
                2. Mirror Swap <ArrowRight size={12} style={{ verticalAlign: 'middle' }} />
              </button>
              <button
                type="button"
                className={`segmented-btn${stage === 'shifted' ? ' active' : ''}`}
                style={{ padding: '9px 13px' }}
                onClick={() => setStage('shifted')}
              >
                3. +65 mod 256
              </button>
              <button
                type="button"
                className={`segmented-btn${stage === 'restored' ? ' active' : ''}`}
                style={{ padding: '9px 13px' }}
                onClick={() => setStage('restored')}
              >
                <RefreshCw size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                4. Reverse &amp; Restore
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <div className="mini-pixel-matrix" aria-label="Interactive 4 by 4 pixel matrix demonstration">
              {displayedGrid.map((px, i) => {
                const lum = 0.299 * px.r + 0.587 * px.g + 0.114 * px.b;
                const isLight = lum > 152;
                return (
                  <div
                    key={i}
                    className="mini-pixel-cell"
                    style={{
                      backgroundColor: `rgb(${px.r}, ${px.g}, ${px.b})`,
                      color: isLight ? '#04131f' : '#ffffff',
                      textShadow: isLight ? 'none' : '0 1px 4px rgba(0, 0, 0, 0.85)'
                    }}
                    title={`Slot ${i} holds pixel #${px.srcIdx} — RGB(${px.r}, ${px.g}, ${px.b})`}
                  >
                    <span>#{px.srcIdx}</span>
                    <span style={{ fontSize: 8.5, opacity: 0.92 }}>
                      {px.r},{px.g}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
