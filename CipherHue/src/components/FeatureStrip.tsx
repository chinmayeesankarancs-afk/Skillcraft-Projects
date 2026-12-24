import { Calculator, Grid3X3, RefreshCw, Scale, Search } from 'lucide-react';
import type { NavSectionId } from './Navbar';

interface FeatureStripProps {
  onSelectFeature: (section: NavSectionId) => void;
}

const FEATURES: Array<{
  title: string;
  description: string;
  icon: typeof Grid3X3;
  target: NavSectionId;
}> = [
  {
    title: 'Pixel Rearrangement',
    description: 'Explore how swapping pixel positions changes an image.',
    icon: Grid3X3,
    target: 'lab'
  },
  {
    title: 'RGB Mathematics',
    description: 'Experiment with colour-channel transformations.',
    icon: Calculator,
    target: 'lab'
  },
  {
    title: 'Reverse Transformation',
    description: 'Restore an image to its original state.',
    icon: RefreshCw,
    target: 'lab'
  },
  {
    title: 'Pixel Inspection',
    description: 'Understand exactly what changed and why.',
    icon: Search,
    target: 'lab'
  },
  {
    title: 'Algorithm Playground',
    description: 'Compare different transformation methods.',
    icon: Scale,
    target: 'playground'
  }
];

export function FeatureStrip({ onSelectFeature }: FeatureStripProps) {
  return (
    <section className="features-section" aria-label="Core capabilities">
      <div className="container">
        <div className="features-grid">
          {FEATURES.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.title}
                type="button"
                className="glass-card feature-card"
                onClick={() => onSelectFeature(item.target)}
              >
                <span className="feature-icon-box" aria-hidden="true">
                  <Icon size={20} />
                </span>
                <span>
                  <span className="feature-title" style={{ display: 'block' }}>
                    {item.title}
                  </span>
                  <span className="feature-desc" style={{ display: 'block' }}>
                    {item.description}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
