import { BookOpen } from 'lucide-react';

const CONCEPTS = [
  {
    num: '01',
    title: 'What Image Encryption Means',
    text: 'Image encryption rearranges visual information or transforms colour values so the picture looks scrambled — while remaining recoverable with the matching rules and parameters.'
  },
  {
    num: '02',
    title: 'How Pixel Manipulation Works',
    text: 'By swapping pixel coordinates (confusion of space) and shifting channel numbers (diffusion of colour), recognizable shapes dissolve into abstract patterns.'
  },
  {
    num: '03',
    title: 'What RGB Values Represent',
    text: 'Every pixel stores three intensity numbers — Red, Green, and Blue — each from 0 (darkest) to 255 (brightest). Mixing them creates over 16.7 million colours.'
  },
  {
    num: '04',
    title: 'Why Reversibility Matters',
    text: 'If a mathematical step loses information (like multiplying mod 256 by an even number), the original photo can never be reconstructed cleanly. Every CipherHue step is strictly invertible.'
  }
];

export function EducationalIntro() {
  return (
    <section className="section-band" aria-label="Educational introduction">
      <div className="container">
        <div className="section-header">
          <div className="section-eyebrow">
            <BookOpen size={14} />
            <span>Core Concepts</span>
          </div>
          <h2 className="section-title">Understanding the Math Behind Every Pixel</h2>
          <p className="section-subtitle">
            Before diving deeper into algorithm comparisons, here are the four building blocks that
            turn a photograph into data you can transform and reconstruct.
          </p>
        </div>

        <div className="edu-grid">
          {CONCEPTS.map((c) => (
            <article key={c.num} className="glass-card edu-card">
              <span className="edu-num">{c.num}</span>
              <h3>{c.title}</h3>
              <p>{c.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
