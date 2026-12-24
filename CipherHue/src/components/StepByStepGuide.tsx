import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

export interface TourStep {
  selector: string;
  title: string;
  body: string;
}

export const LAB_TOUR_STEPS: TourStep[] = [
  {
    selector: '[data-tour="upload"]',
    title: 'Step 1 · Upload or Pick an Image',
    body: 'Drag & drop any PNG/JPG photo, pick one of the four sample images, or upload a saved .cipherhue encrypted file later to unlock it.'
  },
  {
    selector: '[data-tour="rearrangement"]',
    title: 'Step 2 · Choose Pixel Rearrangement',
    body: 'Select how pixel coordinates move — Mirror, Diagonal, Spiral, or Row & Column Rotation. Each option explains itself right inside the selector.'
  },
  {
    selector: '[data-tour="color-op"]',
    title: 'Step 3 · Choose Mathematical Transformation',
    body: 'Modify RGB values modulo 256 using Addition, Subtraction, Channel Rotation, Complement, or Odd Multiplication. Every operation is reversible.'
  },
  {
    selector: '[data-tour="password"]',
    title: 'Step 4 · Set an Encryption Password',
    body: 'Enter and confirm your password here. CipherHue derives an AES-256-GCM key via PBKDF2 with a unique random salt to genuinely lock the encrypted file.'
  },
  {
    selector: '[data-tour="encrypt-btn"]',
    title: 'Step 5 · Click Encrypt Image',
    body: 'This runs the visual pixel layer AND seals the image with AES-256-GCM authentication, generating a downloadable .cipherhue file.'
  },
  {
    selector: '[data-tour="inspector"]',
    title: 'Step 6 · Explore Pixel Inspection',
    body: 'Hover or click any pixel on the Original or Transformed image to view its 9×9 zoomed neighborhood, coordinates, RGB shift, and exact math formula.'
  },
  {
    selector: '[data-tour="decrypt-password"]',
    title: 'Step 7 · Enter Password to Decrypt',
    body: 'Re-enter the original password inside Unlock & Decrypt Password, then click Decrypt Image. Wrong passwords fail authentication immediately.'
  },
  {
    selector: '[data-tour="downloads"]',
    title: 'Step 8 · Verify & Download',
    body: 'Check the exact pixel-by-pixel verification banner, then download your encrypted .cipherhue package or your losslessly restored PNG.'
  }
];

interface StepByStepGuideProps {
  active: boolean;
  onClose: () => void;
}

interface RectState {
  top: number;
  left: number;
  width: number;
  height: number;
}

export function StepByStepGuide({ active, onClose }: StepByStepGuideProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [targetRect, setTargetRect] = useState<RectState | null>(null);

  const measure = useCallback((idx: number) => {
    const step = LAB_TOUR_STEPS[idx];
    const el = document.querySelector(step.selector) as HTMLElement | null;
    if (!el) {
      setTargetRect(null);
      return;
    }
    const r = el.getBoundingClientRect();
    setTargetRect({
      top: r.top,
      left: r.left,
      width: r.width,
      height: r.height
    });
  }, []);

  useEffect(() => {
    if (!active) return;
    setStepIdx(0);
  }, [active]);

  useEffect(() => {
    if (!active) return;
    const step = LAB_TOUR_STEPS[stepIdx];
    const el = document.querySelector(step.selector) as HTMLElement | null;
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
    }
    const raf = requestAnimationFrame(() => measure(stepIdx));
    const timer = window.setTimeout(() => measure(stepIdx), 320);

    const onReflow = () => measure(stepIdx);
    window.addEventListener('resize', onReflow);
    window.addEventListener('scroll', onReflow, true);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      window.removeEventListener('resize', onReflow);
      window.removeEventListener('scroll', onReflow, true);
      window.removeEventListener('keydown', onKey);
    };
  }, [active, stepIdx, measure, onClose]);

  if (!active) return null;

  const step = LAB_TOUR_STEPS[stepIdx];
  const isFirst = stepIdx === 0;
  const isLast = stepIdx === LAB_TOUR_STEPS.length - 1;

  // Smart floating card position inside viewport
  const cardWidth = Math.min(350, window.innerWidth - 28);
  let cardTop = Math.max(24, window.innerHeight / 2 - 110);
  let cardLeft = Math.max(14, (window.innerWidth - cardWidth) / 2);

  if (targetRect) {
    const spaceBelow = window.innerHeight - (targetRect.top + targetRect.height);
    if (spaceBelow >= 210) {
      cardTop = targetRect.top + targetRect.height + 14;
    } else if (targetRect.top >= 210) {
      cardTop = targetRect.top - 190;
    } else {
      cardTop = Math.max(16, window.innerHeight - 216);
    }
    cardTop = Math.max(16, Math.min(window.innerHeight - 212, cardTop));
    cardLeft = Math.max(
      14,
      Math.min(window.innerWidth - cardWidth - 14, targetRect.left + targetRect.width / 2 - cardWidth / 2)
    );
  }

  return (
    <div className="tour-overlay" role="dialog" aria-modal="false" aria-label={step.title}>
      {targetRect && (
        <div
          className="tour-spotlight"
          style={{
            top: targetRect.top - 6,
            left: targetRect.left - 6,
            width: targetRect.width + 12,
            height: targetRect.height + 12
          }}
        />
      )}

      <div
        className="glass-panel tour-popover"
        style={{ top: cardTop, left: cardLeft, width: cardWidth }}
      >
        <div className="tour-popover-header">
          <span className="tour-step-pill">
            {stepIdx + 1} / {LAB_TOUR_STEPS.length}
          </span>
          <button
            type="button"
            className="tour-close-btn"
            onClick={onClose}
            aria-label="Exit step-by-step guide"
          >
            <X size={16} />
          </button>
        </div>

        <h3 className="tour-popover-title">{step.title}</h3>
        <p className="tour-popover-body">{step.body}</p>

        <div className="tour-popover-footer">
          <button type="button" className="btn-ghost" style={{ padding: '6px 10px' }} onClick={onClose}>
            Skip
          </button>

          <div style={{ display: 'flex', gap: 7 }}>
            <button
              type="button"
              className="btn-ghost"
              style={{ padding: '6px 10px' }}
              disabled={isFirst}
              onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
            >
              <ChevronLeft size={14} />
              <span>Back</span>
            </button>
            <button
              type="button"
              className="btn-primary"
              style={{ padding: '7px 14px', fontSize: 12.5 }}
              onClick={() => {
                if (isLast) {
                  onClose();
                } else {
                  setStepIdx((i) => Math.min(LAB_TOUR_STEPS.length - 1, i + 1));
                }
              }}
            >
              <span>{isLast ? 'Finish' : 'Next'}</span>
              {!isLast && <ChevronRight size={14} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
