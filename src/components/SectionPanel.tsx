'use client';

import { useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import type { BuildingPanel } from '@/data/panelData';

interface SectionPanelProps {
  panel: BuildingPanel;
  onClose: () => void;
}

export function SectionPanel({ panel, onClose }: SectionPanelProps) {
  const scrollToSection = useCallback(
    (selector: string) => {
      onClose();
      // Small delay so panel has time to close before scroll
      setTimeout(() => {
        const el = document.querySelector(selector);
        el?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    },
    [onClose],
  );

  // Escape key closes the panel
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  // Lock body scroll while panel is open
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  const content = (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center sm:justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={panel.title}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel */}
      <div
        className="relative w-full sm:w-[420px] sm:h-full sm:max-h-screen
                   bg-graph-900 border-t sm:border-t-0 sm:border-l
                   border-graph-700/60 shadow-2xl
                   flex flex-col overflow-hidden
                   animate-slide-in-panel"
        style={{ borderTopColor: panel.accentColor + '60' }}
      >
        {/* Header */}
        <div
          className="flex-none px-6 pt-6 pb-4 border-b border-graph-800"
          style={{ borderBottomColor: panel.accentColor + '30' }}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2
                className="text-xl font-display font-bold leading-tight"
                style={{ color: panel.accentColor }}
              >
                {panel.title}
              </h2>
              <p className="text-graph-400 text-sm mt-1">
                {panel.subtitle}
              </p>
              {panel.date && (
                <p className="text-graph-400 text-sm mt-0.5">{panel.date}</p>
              )}
            </div>
            <button
              onClick={onClose}
              className="flex-none w-8 h-8 flex items-center justify-center rounded
                         text-graph-500 hover:text-graph-200 hover:bg-graph-800
                         transition-colors duration-150"
              aria-label="Close panel"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                <path d="M3.72 3.72a.75.75 0 0 1 1.06 0L8 6.94l3.22-3.22a.75.75 0 1 1 1.06 1.06L9.06 8l3.22 3.22a.75.75 0 1 1-1.06 1.06L8 9.06l-3.22 3.22a.75.75 0 0 1-1.06-1.06L6.94 8 3.72 4.78a.75.75 0 0 1 0-1.06z" />
              </svg>
            </button>
          </div>
        </div>

        {/* Body — scrollable */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {panel.sections.map((sec, i) => (
            <div key={i}>
              {(sec.heading || sec.subheading || sec.date) && (
                <div className="mb-2">
                  {sec.heading && (
                    <h3
                      className="text-[15px] font-semibold"
                      style={{ color: panel.accentColor }}
                    >
                      {sec.heading}
                    </h3>
                  )}
                  {sec.subheading && (
                    <p className="text-graph-200 text-sm font-medium mt-0.5">{sec.subheading}</p>
                  )}
                  {sec.date && (
                    <p className="text-graph-400 text-sm mt-0.5">{sec.date}</p>
                  )}
                </div>
              )}
              {sec.body && (
                <p className="text-graph-300 text-[15px] leading-relaxed">{sec.body}</p>
              )}
              {sec.bullets && (
                <ul className="space-y-1.5 mt-2">
                  {sec.bullets.map((b, j) => (
                    <li key={j} className="flex gap-2 text-[15px] leading-relaxed text-graph-300">
                      <span className="flex-none mt-0.5" style={{ color: panel.accentColor }}>
                        ▸
                      </span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}
              {sec.tags && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {sec.tags.map((t) => (
                    <span
                      key={t}
                      className="px-2 py-0.5 rounded text-sm bg-graph-800 text-graph-300
                                 border border-graph-700/60"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Footer — CTA */}
        <div className="flex-none px-6 py-4 border-t border-graph-800">
          {panel.links && (
            <div className="flex flex-wrap gap-2 mb-2.5">
              {panel.links.map((link, i) => (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${i === 0 ? 'btn-primary' : 'btn-secondary'} flex-1 !px-3 !py-2.5 text-sm whitespace-nowrap`}
                >
                  {link.label}
                </a>
              ))}
            </div>
          )}
          <button
            onClick={() => scrollToSection(panel.ctaTarget)}
            className="w-full py-2.5 rounded-lg text-[15px] font-semibold
                       transition-all duration-150 hover:brightness-110 active:scale-[0.98]"
            style={{
              background: panel.accentColor + '18',
              border: `1px solid ${panel.accentColor}50`,
              color: panel.accentColor,
            }}
          >
            {panel.ctaLabel}
          </button>
          <p className="mt-2.5 text-center text-sm text-graph-400 select-none">
            Press <kbd className="px-1 py-0.5 rounded bg-graph-700 border border-graph-600 text-graph-200 text-[10px]">E</kbd>
            {' '}or{' '}
            <kbd className="px-1 py-0.5 rounded bg-graph-700 border border-graph-600 text-graph-200 text-[10px]">Esc</kbd>
            {' '}to return to campus
          </p>
        </div>
      </div>
    </div>
  );

  return createPortal(content, document.body);
}
