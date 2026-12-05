import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { HankoStamp } from './SumiArtwork';

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Work', href: '#work' },
  { label: 'Skills', href: '#skills' },
  { label: 'About', href: '#about' },
] as const;

export const Navbar: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  return (
    <>
      <header className="site-header">
        <nav className="wrap site-nav" aria-label="Primary navigation">
          <a href="#home" className="brand-mark" aria-label="Animesh Mudit — Home">
            <HankoStamp size={34} />
            <span className="brand-word">Animesh Mudit</span>
          </a>

          <div className="nav-right">
            <ul className="nav-links">
              {NAV_LINKS.map(item => (
                <li key={item.href}>
                  <a href={item.href} className="nav-link">
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>

            <a href="#contact" className="nav-contact-btn nav-contact-desktop">
              CONTACT
            </a>

            <button
              type="button"
              className="nav-mobile-toggle"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(prev => !prev)}
            >
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </nav>
      </header>

      {menuOpen && (
        <div className="mobile-drawer" role="dialog" aria-label="Mobile navigation">
          <ul className="mobile-drawer-links">
            {NAV_LINKS.map(item => (
              <li key={item.href}>
                <a href={item.href} onClick={() => setMenuOpen(false)}>
                  <span>{item.label}</span>
                  <span className="mono-tag">→</span>
                </a>
              </li>
            ))}
          </ul>

          <a
            href="#contact"
            className="rect-cta"
            style={{ width: '100%' }}
            onClick={() => setMenuOpen(false)}
          >
            <span>Contact</span>
            <span className="cta-arrow" aria-hidden="true">
              →
            </span>
          </a>
        </div>
      )}
    </>
  );
};
