import { CheckCircle2, Code2, Cpu, GraduationCap, ShieldCheck, Users } from 'lucide-react';

export function AboutSection() {
  return (
    <section id="about" className="section-band section-anchor" aria-label="About CipherHue">
      <div className="container">
        <div className="section-header">
          <div className="section-eyebrow">
            <ShieldCheck size={14} />
            <span>Mission &amp; Privacy</span>
          </div>
          <h2 className="section-title">About CipherHue</h2>
          <p className="section-subtitle">
            Make the science of image encryption visible, interactive and understandable — right
            inside your browser with zero setup and zero remote uploads.
          </p>
        </div>

        <div className="about-grid">
          <div className="glass-panel about-card">
            <h3 style={{ fontSize: 19 }}>Who It&apos;s Designed For</h3>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              CipherHue turns abstract modular arithmetic and matrix permutations into immediate
              visual feedback, bridging theory and curiosity for learners of every background.
            </p>
            <div className="audience-list">
              <div className="audience-item">
                <GraduationCap size={17} color="var(--cyan-300)" />
                <span>Cybersecurity Students</span>
              </div>
              <div className="audience-item">
                <Code2 size={17} color="var(--cyan-300)" />
                <span>Developers &amp; Builders</span>
              </div>
              <div className="audience-item">
                <Cpu size={17} color="var(--cyan-300)" />
                <span>Image-Processing Beginners</span>
              </div>
              <div className="audience-item">
                <Users size={17} color="var(--cyan-300)" />
                <span>Curious Learners &amp; Educators</span>
              </div>
            </div>
          </div>

          <div className="glass-panel about-card">
            <h3 style={{ fontSize: 19 }}>Privacy &amp; Responsible Use</h3>
            <ul className="privacy-list">
              <li>
                <CheckCircle2 size={16} color="var(--ok-text)" style={{ flexShrink: 0, marginTop: 2 }} />
                <span>100% browser-local HTML5 Canvas processing — images never leave your device.</span>
              </li>
              <li>
                <CheckCircle2 size={16} color="var(--ok-text)" style={{ flexShrink: 0, marginTop: 2 }} />
                <span>No accounts, no login, no remote uploads, and no cloud image storage.</span>
              </li>
              <li>
                <CheckCircle2 size={16} color="var(--ok-text)" style={{ flexShrink: 0, marginTop: 2 }} />
                <span>Clear your loaded image and local memory instantly anytime using Clear Session.</span>
              </li>
            </ul>
            <div className="disclaimer-box">
              CipherHue is an educational image-transformation platform designed for experimentation
              and learning. Its custom pixel transformations are not intended to provide
              production-grade cryptographic protection or secure sensitive data.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
