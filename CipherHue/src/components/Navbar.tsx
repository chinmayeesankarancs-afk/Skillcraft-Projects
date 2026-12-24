import { useState } from 'react';
import { GraduationCap, Menu, X } from 'lucide-react';
import { Logo } from './Logo';

export type NavSectionId = 'home' | 'lab' | 'playground' | 'how-it-works' | 'about';

const NAV_ITEMS: Array<{ id: NavSectionId; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'lab', label: 'Encryption Lab' },
  { id: 'playground', label: 'Algorithm Playground' },
  { id: 'how-it-works', label: 'How It Works' },
  { id: 'about', label: 'About' }
];

interface NavbarProps {
  activeSection: NavSectionId;
  onNavigate: (section: NavSectionId) => void;
}

export function Navbar({ activeSection, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleClick = (id: NavSectionId) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleClick('home');
          }}
        >
          <Logo />
        </a>

        <nav className="nav-links" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`nav-link${activeSection === item.id ? ' active' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                handleClick(item.id);
              }}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="nav-badge" title="Built strictly for learning and interactive experimentation">
          <GraduationCap size={15} />
          <span>Educational Project</span>
        </div>

        <button
          type="button"
          className="nav-mobile-toggle"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      <nav className={`nav-mobile-drawer${mobileOpen ? ' open' : ''}`} aria-label="Mobile navigation">
        {NAV_ITEMS.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            className={`nav-mobile-link${activeSection === item.id ? ' active' : ''}`}
            onClick={(e) => {
              e.preventDefault();
              handleClick(item.id);
            }}
          >
            {item.label}
          </a>
        ))}
      </nav>
    </header>
  );
}
