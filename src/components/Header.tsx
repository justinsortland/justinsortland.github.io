'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { ExternalIcon } from './icons';
import { Logo } from './Logo';

const navigation = [
  { name: 'Projects', href: '/#projects' },
  { name: 'Experience', href: '/#experience' },
  { name: 'Open Source', href: '/#open-source' },
  { name: 'Contact', href: '/#contact' },
];

export function Header() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 8);
    // The page may already be scrolled on load (anchor links, reloads)
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isMobileMenuOpen]);

  // Opaque, so article text never shows through behind the logo
  const solid = isScrolled || isMobileMenuOpen;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 border-b ${
        solid ? 'bg-graph-900 border-graph-600' : 'bg-transparent border-transparent'
      }`}
    >
      <nav className="section-container" aria-label="Main navigation">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2.5 group" aria-label="Justin Sortland, home">
            <Logo />
            {/* The link's aria-label names it on mobile, where only the mark shows */}
            <span className="hidden md:inline font-display font-bold text-lg text-graph-100 group-hover:text-accent transition-colors">
              Justin Sortland
            </span>
          </Link>

          {/* Desktop navigation */}
          <div className="hidden md:flex items-center gap-1 -mr-3">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="px-3 py-2 rounded-lg text-[15px] font-medium text-graph-300 hover:text-graph-100 transition-colors"
              >
                {item.name}
              </Link>
            ))}
            <a
              href="/resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-[15px] font-medium text-graph-100 hover:text-accent transition-colors"
            >
              Resume
              <ExternalIcon />
            </a>
          </div>

          {/* Mobile menu button */}
          <button
            type="button"
            className="md:hidden -mr-2.5 p-2.5 rounded-lg text-graph-200 hover:text-graph-100 transition-colors"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-menu"
            aria-label="Toggle navigation menu"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d={isMobileMenuOpen ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'}
              />
            </svg>
          </button>
        </div>

        {/* Mobile navigation: `hidden` also removes the closed links from the tab order */}
        <div id="mobile-menu" hidden={!isMobileMenuOpen} className="md:hidden border-t border-graph-600 py-3">
          {navigation.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              onClick={() => setIsMobileMenuOpen(false)}
              className="block py-3 text-base font-medium text-graph-200 hover:text-accent transition-colors"
            >
              {item.name}
            </Link>
          ))}
          <a
            href="/resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setIsMobileMenuOpen(false)}
            className="flex items-center gap-1.5 py-3 text-base font-medium text-graph-200 hover:text-accent transition-colors"
          >
            Resume
            <ExternalIcon />
          </a>
        </div>
      </nav>
    </header>
  );
}
