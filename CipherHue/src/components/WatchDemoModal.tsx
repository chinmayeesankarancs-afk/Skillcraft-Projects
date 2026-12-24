import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Lock,
  Pause,
  Play,
  ShieldCheck,
  Sparkles,
  Unlock,
  UploadCloud,
  X
} from 'lucide-react';

interface WatchDemoModalProps {
  open: boolean;
  onClose: () => void;
  onStartInteractiveGuide: () => void;
}

interface DemoScene {
  id: number;
  title: string;
  caption: string;
  badge: string;
  durationMs: number;
}

const DEMO_SCENES: DemoScene[] = [
  {
    id: 1,
    title: 'Upload or Select an Image',
    caption: 'Start by dragging a PNG/JPG photo into the lab or picking a built-in sample. Everything stays locally in your browser.',
    badge: 'Stage 1 · Input',
    durationMs: 3600
  },
  {
    id: 2,
    title: 'Choose a Pixel Rearrangement',
    caption: 'Pick Mirror, Diagonal, Spiral, or Row & Column Rotation to move pixel coordinates around the grid.',
    badge: 'Stage 2 · Spatial',
    durationMs: 3600
  },
  {
    id: 3,
    title: 'Select RGB Colour Mathematics',
    caption: 'Apply Modular Addition, Subtraction, Channel Rotation, Complement, or Odd Multiplication modulo 256.',
    badge: 'Stage 3 · Colour Math',
    durationMs: 3600
  },
  {
    id: 4,
    title: 'Set an Encryption Password',
    caption: 'Enter and confirm a strong password. Web Crypto derives a unique 256-bit key via PBKDF2 with a fresh random salt.',
    badge: 'Stage 4 · Security',
    durationMs: 3800
  },
  {
    id: 5,
    title: 'Encrypt Image (Visual + AES-256-GCM)',
    caption: 'CipherHue transforms the pixels visually and seals the payload inside an authenticated .cipherhue file.',
    badge: 'Stage 5 · Encrypt',
    durationMs: 3800
  },
  {
    id: 6,
    title: 'Inspect Transformed Pixels & RGB',
    caption: 'Hover or click any pixel to zoom in 9×9, compare original vs. transformed RGB values, and read the exact formula.',
    badge: 'Stage 6 · Inspect',
    durationMs: 3600
  },
  {
    id: 7,
    title: 'Decrypt Using the Correct Password',
    caption: 'Re-enter your password to unlock the AES-256-GCM envelope. Wrong passwords fail authentication immediately.',
    badge: 'Stage 7 · Decrypt',
    durationMs: 3900
  },
  {
    id: 8,
    title: 'Verify & Download Your Results',
    caption: 'Confirm 0 differing pixels against the original, then download either the encrypted .cipherhue or restored PNG.',
    badge: 'Stage 8 · Complete',
    durationMs: 3800
  }
];

export function WatchDemoModal({ open, onClose, onStartInteractiveGuide }: WatchDemoModalProps) {
  const [sceneIndex, setSceneIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    if (!open) return;
    setSceneIndex(0);
    setIsPlaying(true);
  }, [open]);

  useEffect(() => {
    if (!open || !isPlaying) return;
    const timer = window.setTimeout(() => {
      setSceneIndex((prev) => (prev + 1) % DEMO_SCENES.length);
    }, DEMO_SCENES[sceneIndex].durationMs);
    return () => window.clearTimeout(timer);
  }, [open, isPlaying, sceneIndex]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') setSceneIndex((p) => (p + 1) % DEMO_SCENES.length);
      if (e.key === 'ArrowLeft') setSceneIndex((p) => (p - 1 + DEMO_SCENES.length) % DEMO_SCENES.length);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const scene = DEMO_SCENES[sceneIndex];
  const progressPct = ((sceneIndex + 1) / DEMO_SCENES.length) * 100;

  return (
    <div
      className="demo-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="demo-modal-title"
      onClick={onClose}
    >
      <div className="glass-panel demo-modal" onClick={(e) => e.stopPropagation()}>
        <div className="demo-modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="demo-badge-pill">{scene.badge}</span>
            <h2 id="demo-modal-title" style={{ fontSize: 19 }}>
              CipherHue Walkthrough Demo
            </h2>
          </div>
          <button
            type="button"
            className="demo-close-btn"
            onClick={onClose}
            aria-label="Close demo walkthrough"
          >
            <X size={18} />
          </button>
        </div>

        {/* Animated Stage Viewport */}
        <div className="demo-stage">
          <div className="demo-stage-grid" key={scene.id}>
            {scene.id === 1 && (
              <div className="demo-visual-center">
                <div className="demo-drop-card">
                  <UploadCloud size={34} color="var(--cyan-300)" />
                  <strong>tabby-cat.jpg</strong>
                  <span className="mono" style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    560 × 560 · Loaded locally
                  </span>
                </div>
                <img src="/samples/tabby-cat.jpg" alt="" className="demo-photo-card" />
              </div>
            )}

            {scene.id === 2 && (
              <div className="demo-visual-center">
                <img src="/samples/tabby-cat.jpg" alt="" className="demo-photo-card demo-mirror-anim" />
                <div className="demo-callout-card">
                  <span className="demo-callout-title">Spiral / Mirror Mapping</span>
                  <span className="mono demo-callout-formula">(x, y) → (W−1−x, y)</span>
                  <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                    Every pixel moves deterministically to a new coordinate.
                  </span>
                </div>
              </div>
            )}

            {scene.id === 3 && (
              <div className="demo-visual-center">
                <div className="demo-math-card">
                  <div className="demo-rgb-pill">
                    <span className="dot-r" /> 245 → <strong>(245+42) mod 256 = 31</strong>
                  </div>
                  <div className="demo-rgb-pill">
                    <span className="dot-g" /> 180 → <strong>(180+42) mod 256 = 222</strong>
                  </div>
                  <div className="demo-rgb-pill">
                    <span className="dot-b" /> 120 → <strong>(120+42) mod 256 = 162</strong>
                  </div>
                </div>
                <img src="/samples/tabby-cat.jpg" alt="" className="demo-photo-card demo-hue-anim" />
              </div>
            )}

            {scene.id === 4 && (
              <div className="demo-visual-center">
                <div className="demo-pw-mock">
                  <ShieldCheck size={28} color="var(--cyan-300)" />
                  <div className="demo-pw-dots">••••••••••••</div>
                  <div className="pw-strength-bars" style={{ width: 180 }}>
                    {[1, 2, 3, 4].map((s) => (
                      <span key={s} className="pw-strength-seg" style={{ background: '#2ee6d6' }} />
                    ))}
                  </div>
                  <span className="mono" style={{ fontSize: 11, color: 'var(--cyan-300)' }}>
                    PBKDF2 · 210,000 iterations · 16-byte salt
                  </span>
                </div>
              </div>
            )}

            {scene.id === 5 && (
              <div className="demo-visual-center">
                <img src="/samples/tabby-cat.jpg" alt="" className="demo-photo-card demo-encrypt-anim" />
                <div className="demo-arrow-pulse">
                  <Lock size={22} />
                </div>
                <div className="demo-file-chip">
                  <Sparkles size={18} color="var(--cyan-300)" />
                  <strong>tabby-cat.cipherhue</strong>
                  <span style={{ fontSize: 11, color: 'var(--ok-text)' }}>
                    AES-256-GCM Authenticated
                  </span>
                </div>
              </div>
            )}

            {scene.id === 6 && (
              <div className="demo-visual-center">
                <div className="demo-zoom-grid" aria-hidden="true">
                  {Array.from({ length: 9 }).map((_, idx) => (
                    <span
                      key={idx}
                      className={`demo-zoom-cell${idx === 4 ? ' active' : ''}`}
                      style={{
                        backgroundColor:
                          idx === 4
                            ? 'rgb(162, 144, 100)'
                            : `rgb(${80 + idx * 14}, ${96 + idx * 9}, ${112 + idx * 7})`
                      }}
                    />
                  ))}
                </div>
                <div className="demo-callout-card">
                  <span className="demo-callout-title">Pixel (235, 212)</span>
                  <span className="mono demo-callout-formula">Orig: (120, 102, 58)</span>
                  <span className="mono demo-callout-formula">Trans: (162, 144, 100)</span>
                </div>
              </div>
            )}

            {scene.id === 7 && (
              <div className="demo-visual-center">
                <div className="demo-decrypt-split">
                  <div className="demo-auth-pill err">Wrong password → Auth rejected</div>
                  <div className="demo-auth-pill ok">
                    <Unlock size={14} /> Correct password → Unlocked!
                  </div>
                </div>
                <img src="/samples/tabby-cat.jpg" alt="" className="demo-photo-card" />
              </div>
            )}

            {scene.id === 8 && (
              <div className="demo-visual-center">
                <div className="demo-verified-card">
                  <CheckCircle2 size={34} color="#34d399" />
                  <strong>0 Differing Pixels</strong>
                  <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                    100% exact RGBA restoration verified
                  </span>
                  <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
                    <span className="stats-chip">
                      <Download size={12} /> .cipherhue
                    </span>
                    <span className="stats-chip">
                      <Download size={12} /> restored.png
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="demo-caption-box">
            <h3>
              {scene.id}. {scene.title}
            </h3>
            <p>{scene.caption}</p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="demo-progress-track" aria-hidden="true">
          <div className="demo-progress-fill" style={{ width: `${progressPct}%` }} />
        </div>

        {/* Playback Controls */}
        <div className="demo-controls">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => setSceneIndex((p) => (p - 1 + DEMO_SCENES.length) % DEMO_SCENES.length)}
              aria-label="Previous demo stage"
            >
              <ChevronLeft size={16} />
              <span>Prev</span>
            </button>
            <button
              type="button"
              className="btn-primary"
              style={{ padding: '8px 16px', fontSize: 13 }}
              onClick={() => setIsPlaying((p) => !p)}
            >
              {isPlaying ? <Pause size={14} /> : <Play size={14} fill="currentColor" />}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => setSceneIndex((p) => (p + 1) % DEMO_SCENES.length)}
              aria-label="Next demo stage"
            >
              <span>Next</span>
              <ChevronRight size={16} />
            </button>
          </div>

          <div className="demo-step-dots" role="tablist" aria-label="Demo stages">
            {DEMO_SCENES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={idx === sceneIndex}
                className={`demo-step-dot${idx === sceneIndex ? ' active' : ''}`}
                title={s.title}
                onClick={() => {
                  setSceneIndex(idx);
                  setIsPlaying(false);
                }}
              >
                {s.id}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="btn-secondary"
            style={{ padding: '8px 14px', fontSize: 13 }}
            onClick={() => {
              onClose();
              onStartInteractiveGuide();
            }}
          >
            Try Interactive Guide →
          </button>
        </div>
      </div>
    </div>
  );
}
