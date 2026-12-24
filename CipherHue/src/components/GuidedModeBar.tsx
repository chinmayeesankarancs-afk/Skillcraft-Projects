import { BookOpenCheck, PlayCircle, Sparkles } from 'lucide-react';

interface GuidedModeBarProps {
  onWatchDemo: () => void;
  onStartGuide: () => void;
  onTurnOff: () => void;
}

export function GuidedModeBar({ onWatchDemo, onStartGuide, onTurnOff }: GuidedModeBarProps) {
  return (
    <div className="guided-banner" role="region" aria-label="Guided Mode learning options">
      <div className="guided-banner-copy">
        <span className="guided-banner-icon" aria-hidden="true">
          <Sparkles size={17} />
        </span>
        <div>
          <div className="guided-banner-title">Guided Mode is ON</div>
          <p className="guided-banner-desc">
            Watch a quick animated walkthrough or follow an interactive 8-step guide right on the
            Encryption Lab controls.
          </p>
        </div>
      </div>

      <div className="guided-banner-actions">
        <button type="button" className="btn-primary guided-btn" onClick={onWatchDemo}>
          <PlayCircle size={16} />
          <span>Watch Demo</span>
        </button>
        <button type="button" className="btn-secondary guided-btn" onClick={onStartGuide}>
          <BookOpenCheck size={16} />
          <span>Start Step-by-Step Guide</span>
        </button>
        <button type="button" className="btn-ghost" onClick={onTurnOff}>
          Hide Guide
        </button>
      </div>
    </div>
  );
}
