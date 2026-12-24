import { useEffect, useRef, useState } from 'react';
import { ArrowRight, BookOpen, ChevronRight, Play } from 'lucide-react';
import { buildHeroBlockScrambledCanvas, loadImageFromSample } from '../utils/imageIO';
import { encryptImage } from '../engine/pipeline';
import { DEFAULT_CONFIG } from '../engine/types';

interface HeroSectionProps {
  onStartExperimenting: () => void;
  onExploreScience: () => void;
}

type HeroDemoMode = 'mosaic' | 'spiral-mod' | 'rotate-channel';

export function HeroSection({ onStartExperimenting, onExploreScience }: HeroSectionProps) {
  const transformedCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [demoMode, setDemoMode] = useState<HeroDemoMode>('mosaic');
  const [sourceReady, setSourceReady] = useState(false);
  const sourceRef = useRef<Awaited<ReturnType<typeof loadImageFromSample>> | null>(null);

  useEffect(() => {
    let active = true;
    loadImageFromSample('/samples/alpine-lake.jpg', 'Alpine Lake', 'JPEG')
      .then((loaded) => {
        if (!active) return;
        sourceRef.current = loaded;
        setSourceReady(true);
      })
      .catch(() => {
        // Fallback silently if asset is unavailable
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const canvas = transformedCanvasRef.current;
    const loaded = sourceRef.current;
    if (!canvas || !loaded || !sourceReady) return;

    if (demoMode === 'mosaic') {
      buildHeroBlockScrambledCanvas(canvas, loaded.buffer, 13);
    } else if (demoMode === 'spiral-mod') {
      const out = encryptImage(loaded.buffer, {
        ...DEFAULT_CONFIG,
        rearrangement: 'spiral',
        spiralShift: 33,
        colorOp: 'mod-add',
        modOffset: 68
      });
      canvas.width = out.image.width;
      canvas.height = out.image.height;
      const ctx = canvas.getContext('2d');
      ctx?.putImageData(new ImageData(new Uint8ClampedArray(out.image.data), out.image.width, out.image.height), 0, 0);
    } else {
      const out = encryptImage(loaded.buffer, {
        ...DEFAULT_CONFIG,
        rearrangement: 'rotate-rc',
        rotationSelection: 'passcode-varied',
        passcode: 'cipherhue',
        colorOp: 'channel-rotate',
        channelRotateMode: 'rgb-left'
      });
      canvas.width = out.image.width;
      canvas.height = out.image.height;
      const ctx = canvas.getContext('2d');
      ctx?.putImageData(new ImageData(new Uint8ClampedArray(out.image.data), out.image.width, out.image.height), 0, 0);
    }
  }, [demoMode, sourceReady]);

  const cycleDemoMode = () => {
    setDemoMode((prev) =>
      prev === 'mosaic' ? 'spiral-mod' : prev === 'spiral-mod' ? 'rotate-channel' : 'mosaic'
    );
  };

  const modeLabel: Record<HeroDemoMode, string> = {
    mosaic: 'Live block rearrangement + channel shift',
    'spiral-mod': 'Live spiral traversal + mod 256 addition',
    'rotate-channel': 'Live row/col rotation + RGB channel shift'
  };

  return (
    <section id="home" className="hero-section section-anchor">
      <div className="container">
        <div className="hero-grid">
          <div>
            <div className="hero-pill">
              <span className="hero-pill-dot" aria-hidden="true" />
              Interactive Image Security Lab
            </div>
            <h1 className="hero-title">
              Your pixels. Your rules.
              <br />
              Your <span className="accent">experiment.</span>
            </h1>
            <p className="hero-subtitle">
              Discover how mathematical transformations and pixel rearrangement can change the way an
              image looks — and learn how to reverse them.
            </p>
            <div className="hero-actions">
              <button type="button" className="btn-primary" onClick={onStartExperimenting}>
                <Play size={16} fill="currentColor" />
                <span>Start Experimenting</span>
                <ArrowRight size={17} />
              </button>
              <button type="button" className="btn-secondary" onClick={onExploreScience}>
                <BookOpen size={17} />
                <span>Explore the Science</span>
              </button>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-glow-orb" aria-hidden="true" />
            <div className="hero-pixel-bits" aria-hidden="true">
              <span className="hero-bit" style={{ width: 12, height: 12, top: '18%', left: '4%' }} />
              <span className="hero-bit" style={{ width: 8, height: 8, top: '34%', left: '1%', animationDelay: '0.8s' }} />
              <span className="hero-bit" style={{ width: 14, height: 14, bottom: '20%', left: '6%', animationDelay: '1.4s' }} />
              <span className="hero-bit" style={{ width: 11, height: 11, top: '12%', right: '5%', animationDelay: '0.5s' }} />
              <span className="hero-bit" style={{ width: 16, height: 16, bottom: '26%', right: '2%', animationDelay: '1.9s' }} />
              <span className="hero-bit" style={{ width: 9, height: 9, top: '52%', right: '0%', animationDelay: '2.4s' }} />
            </div>

            <div style={{ width: '100%', maxWidth: 600 }}>
              <div className="hero-compare-stage">
                <div className="hero-frame hero-frame-left">
                  <img src="/samples/alpine-lake.jpg" alt="Original alpine mountain lake photograph" />
                  <span className="hero-frame-tag">Original</span>
                </div>

                <button
                  type="button"
                  className="hero-arrow-bridge"
                  onClick={cycleDemoMode}
                  title="Click to preview a different real pixel transformation"
                  aria-label="Switch hero pixel transformation preview"
                >
                  <ChevronRight size={22} />
                </button>

                <div className="hero-frame hero-frame-right">
                  <canvas
                    ref={transformedCanvasRef}
                    aria-label="Transformed pixel-encrypted version of the alpine lake image"
                  />
                  <span className="hero-frame-tag encrypted">Encrypted</span>
                </div>
              </div>
              <p className="hero-mode-hint">
                {modeLabel[demoMode]} · Click the arrow to cycle live transforms
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
