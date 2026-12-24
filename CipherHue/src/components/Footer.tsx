import { ShieldCheck } from 'lucide-react';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-disclaimer">
          <ShieldCheck size={20} className="footer-shield" aria-hidden="true" />
          <p>
            CipherHue is an educational image-transformation platform designed for experimentation
            and learning. Its custom pixel transformations are not intended to provide
            production-grade cryptographic protection or secure sensitive data.
          </p>
        </div>

        <div className="footer-motto">EXPLORE • LEARN • EXPERIMENT</div>
      </div>
    </footer>
  );
}
