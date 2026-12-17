'use client';

import { useState, useCallback, useEffect } from 'react';
import dynamic from 'next/dynamic';
import type { NearBuilding } from './voxel/VoxelWorld';
import type { BuildingConfig } from './voxel/campus';
import { SectionPanel } from './SectionPanel';
import { ExternalIcon, GitHubIcon, LinkedInIcon } from './icons';
import { VoxelErrorBoundary } from './voxel/VoxelErrorBoundary';
import { VoxelFallback } from './voxel/VoxelFallback';
import { BuildingDirectory } from './voxel/BuildingDirectory';
import { isWebGL2Available } from './voxel/webgl';
import { PANEL_DATA, type BuildingPanel } from '@/data/panelData';

function WorldLoading() {
  return (
    <div className="w-full h-full flex items-center justify-center bg-graph-900">
      <div className="text-center">
        <div className="w-8 h-8 border-2 border-accent/40 border-t-accent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-graph-500 text-sm font-mono">Loading world…</p>
      </div>
    </div>
  );
}

// Dynamically import the 3-D scene so it never runs during SSR / static build.
const VoxelWorld = dynamic(() => import('./voxel/VoxelWorld'), {
  ssr: false,
  loading: WorldLoading,
});

// 'pending' until mounted: the static export and the first client render must
// match, and WebGL can only be probed in the browser.
type RenderMode = 'pending' | 'webgl' | 'fallback';

export function VoxelHero() {
  const [nearBuilding, setNearBuilding] = useState<NearBuilding>(null);
  const [activePanel, setActivePanel] = useState<BuildingPanel | null>(null);
  const [renderMode, setRenderMode] = useState<RenderMode>('pending');
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    setRenderMode(isWebGL2Available() ? 'webgl' : 'fallback');
  }, []);

  const switchToFallback = useCallback(() => {
    setNearBuilding(null);
    setRenderMode('fallback');
  }, []);
  const handleContextLost = useCallback(() => {
    setNearBuilding(null);
    setContextLost(true);
  }, []);
  const handleContextRestored = useCallback(() => setContextLost(false), []);

  const showFallback = renderMode === 'fallback' || contextLost;

  const handleNear = useCallback((b: NearBuilding) => {
    setNearBuilding(b);
  }, []);

  const openPanelById = useCallback((id: string) => {
    const panel = PANEL_DATA[id];
    if (panel) setActivePanel(panel);
  }, []);

  const openPanel = useCallback((b: BuildingConfig) => openPanelById(b.id), [openPanelById]);

  const closePanel = useCallback(() => setActivePanel(null), []);

  // E toggles panel for nearest building; Escape always closes
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'Escape') { closePanel(); return; }
      if (e.key === 'e' || e.key === 'E') {
        if (activePanel) closePanel();
        else if (nearBuilding) openPanel(nearBuilding);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [nearBuilding, activePanel, openPanel, closePanel]);

  return (
    <>
      <section
        className="bg-graph-900"
        aria-label="Hero"
      >
        <div className="section-container pt-24 pb-12 md:pb-14">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-10 lg:gap-14 items-center">

            {/* ── Left column: text content ─────────────────────── */}
            <div className="lg:col-span-2">
              <p className="flex items-center gap-2.5 text-[15px] font-medium text-graph-200">
                <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
                Open to SF, NYC &amp; remote roles
              </p>

              <h1 className="mt-5 font-display text-[2.75rem] md:text-5xl xl:text-[3.5rem] font-bold tracking-tight text-graph-100 leading-[1.05]">
                Justin Sortland
              </h1>
              <p className="mt-3 text-lg font-medium text-accent">
                <span className="whitespace-nowrap">Software Engineer ·</span>{' '}
                <span className="whitespace-nowrap">Applied AI &amp; Infrastructure</span>
              </p>

              <p className="mt-6 text-lg leading-relaxed text-graph-200">
                I build AI applications and the infrastructure behind them. My latest
                project, Counterparty, helps homeowners and contractors catch potential
                issues in residential permit plans before submission.
              </p>
              <p className="mt-3 text-[15px] text-graph-400">
                Northwestern University, BS/MS Computer Science
              </p>

              <div className="mt-8 flex gap-3">
                <a
                  href="https://counterparty.build/demo"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary gap-2 flex-1 sm:flex-none px-3 sm:px-5"
                >
                  Try Counterparty
                  <ExternalIcon />
                </a>
                <a
                  href="/resume.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary gap-2 flex-1 sm:flex-none px-3 sm:px-5"
                >
                  Resume
                  <ExternalIcon />
                </a>
              </div>

              <div className="mt-4 flex gap-6">
                <a href="https://github.com/justinsortland" target="_blank" rel="noopener noreferrer" className="text-link">
                  <GitHubIcon />
                  GitHub
                </a>
                <a href="https://linkedin.com/in/justinsortland" target="_blank" rel="noopener noreferrer" className="text-link">
                  <LinkedInIcon />
                  LinkedIn
                </a>
              </div>
            </div>

            {/* ── Right column: bounded 3-D canvas ─────────────── */}
            <div className="lg:col-span-3">
              <div
                className="relative h-64 sm:h-80 lg:h-[520px] rounded-xl overflow-hidden
                           border border-graph-700/50 bg-graph-900"
                aria-label="Interactive voxel portfolio world"
              >
                {renderMode === 'pending' && <WorldLoading />}
                {renderMode === 'webgl' && (
                  <VoxelErrorBoundary onError={switchToFallback}>
                    <VoxelWorld
                      onNearBuilding={handleNear}
                      onBuildingClick={openPanel}
                      panelOpen={!!activePanel}
                      onContextLost={handleContextLost}
                      onContextRestored={handleContextRestored}
                    />
                  </VoxelErrorBoundary>
                )}
                {showFallback && <VoxelFallback onSelect={openPanelById} />}

                {!showFallback && <BuildingDirectory onSelect={openPanelById} />}

                {/* Proximity prompt, top-center; building labels keep clear of it */}
                <div
                  className={`absolute top-3 left-1/2 -translate-x-1/2 z-10 transition-all duration-300
                    ${nearBuilding && !activePanel ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2 pointer-events-none'}`}
                >
                  {nearBuilding && (
                    <button
                      onClick={() => openPanel(nearBuilding)}
                      className="flex items-center gap-2 px-4 py-2 rounded-lg
                                 bg-graph-900/90 border border-accent/50
                                 text-[13px] text-graph-200 hover:text-accent
                                 transition-colors duration-150 cursor-pointer"
                      aria-label={`Open ${nearBuilding.label} panel`}
                    >
                      <span className="touch:hidden">
                        Press <kbd className="mx-0.5 rounded border border-graph-500 bg-graph-700 px-1.5 py-0.5 font-sans text-xs text-graph-100">E</kbd> to open
                      </span>
                      <span className="hidden touch:inline">Open</span>
                      <span className="font-semibold text-accent">{nearBuilding.label}</span>
                    </button>
                  )}
                </div>
              </div>
              {/* Kept in flow (invisible) in fallback mode to avoid a layout shift */}
              <p
                className={`text-graph-400 text-sm mt-2.5 text-right select-none
                  ${showFallback ? 'invisible' : ''}`}
                aria-hidden={showFallback || undefined}
              >
                <span className="touch:hidden">Walk with WASD or arrow keys, or click any building</span>
                <span className="hidden touch:inline">Tap any building to learn more</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Detail panel — rendered via portal at body level ── */}
      {activePanel && <SectionPanel panel={activePanel} onClose={closePanel} />}
    </>
  );
}
