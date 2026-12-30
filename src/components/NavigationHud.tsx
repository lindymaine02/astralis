import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  Compass,
  FileText,
  Flame,
  History,
  Maximize2,
  Minus,
  Orbit,
  Plus,
  Search,
  Sliders,
  Sparkles,
  X
} from 'lucide-react';
import { HOTWORD_TOPICS } from '../data/seedUniverse';
import type {
  CelestialNode,
  LodTelemetry,
  ResearchConfig,
  ResearchHistoryItem
} from '../types/universe';

export type DockTab = 'trending' | 'saved' | 'history' | 'config' | null;

interface NavigationHudProps {
  nodes: CelestialNode[];
  nodeMap: Map<string, CelestialNode>;
  activeGalaxyId: string | null;
  savedIds: string[];
  history: ResearchHistoryItem[];
  config: ResearchConfig;
  telemetry: LodTelemetry;
  activeDock: DockTab;
  onSetDock: (tab: DockTab) => void;
  onSelectNode: (node: CelestialNode) => void;
  onFocusGalaxy: (galaxy: CelestialNode) => void;
  onResetOverview: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onOpenAddTopic: () => void;
  onOpenPdfStudio: () => void;
  pdfCount: number;
  onUpdateConfig: (patch: Partial<ResearchConfig>) => void;
}

export const NavigationHud: React.FC<NavigationHudProps> = ({
  nodes,
  nodeMap,
  activeGalaxyId,
  savedIds,
  history,
  config,
  telemetry,
  activeDock,
  onSetDock,
  onSelectNode,
  onFocusGalaxy,
  onResetOverview,
  onZoomIn,
  onZoomOut,
  onOpenAddTopic,
  onOpenPdfStudio,
  pdfCount,
  onUpdateConfig
}) => {
  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const galaxies = useMemo(() => nodes.filter((n) => n.type === 'galaxy'), [nodes]);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const matches: Array<{ node: CelestialNode; score: number }> = [];
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      const nameL = n.name.toLowerCase();
      let score = 0;
      if (nameL === q) score = 100;
      else if (nameL.startsWith(q)) score = 70;
      else if (nameL.includes(q)) score = 45;
      else if (n.category.toLowerCase().includes(q)) score = 22;
      else if (n.tags.some((t) => t.toLowerCase().includes(q))) score = 28;
      if (score > 0) {
        if (!n.isProcedural) score += 12;
        matches.push({ node: n, score });
      }
    }
    matches.sort((a, b) => b.score - a.score);
    return matches.slice(0, 9).map((m) => m.node);
  }, [nodes, query]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) && document.activeElement !== inputRef.current) {
        const tag = (document.activeElement?.tagName ?? '').toLowerCase();
        if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const savedNodes = useMemo(
    () => savedIds.map((id) => nodeMap.get(id)).filter((n): n is CelestialNode => Boolean(n)),
    [savedIds, nodeMap]
  );

  const toggleTab = (tab: Exclude<DockTab, null>) => {
    onSetDock(activeDock === tab ? null : tab);
  };

  return (
    <>
      {/* TOP FLOATING BAR: Brand + Universal Search + Add Topic */}
      <header className="top-hud">
        <button className="brand-pill" onClick={onResetOverview} title="Return to Universe Overview (R)">
          <Orbit size={16} className="brand-icon" />
          <span className="brand-name">ASTRALIS</span>
        </button>

        <div className="search-wrap">
          <div className={`search-box ${searchFocused ? 'focused' : ''}`}>
            <Search size={15} className="search-icon" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 160)}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${nodes.length.toLocaleString()} celestial topics, stars, or galaxies...`}
              aria-label="Universal knowledge search"
            />
            {query ? (
              <button className="clear-search" onClick={() => setQuery('')} aria-label="Clear search">
                <X size={13} />
              </button>
            ) : (
              <kbd className="kbd-hint">/</kbd>
            )}
          </div>

          {searchFocused && query.trim().length > 0 && (
            <div className="search-dropdown" role="listbox">
              {searchResults.length === 0 ? (
                <div className="search-empty">
                  <span>No celestial body matches "{query}".</span>
                  <button
                    className="btn-primary small"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      onOpenAddTopic();
                    }}
                  >
                    <Plus size={12} /> Research & Add
                  </button>
                </div>
              ) : (
                searchResults.map((n) => (
                  <button
                    key={n.id}
                    className="search-result-row"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      onSelectNode(n);
                      setQuery('');
                      setSearchFocused(false);
                    }}
                  >
                    <span className="mini-dot" style={{ background: n.color }} />
                    <div className="search-result-copy">
                      <strong>{n.name}</strong>
                      <span>
                        {n.category} · {n.type.replace('_', ' ')}
                      </span>
                    </div>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        <div className="top-actions">
          <button className="pdf-studio-btn" onClick={onOpenPdfStudio} title="Upload & Study PDF Flowchart Lectures">
            <FileText size={15} />
            <span className="hide-mobile">PDF Studio</span>
            {pdfCount > 0 && <span className="pill-badge">{pdfCount}</span>}
          </button>
          <button className="add-topic-btn" onClick={onOpenAddTopic} title="Add Topic (Auto-Correlated)">
            <Plus size={15} />
            <span className="hide-mobile">Add Topic</span>
          </button>
        </div>
      </header>

      {/* FLOATING GALAXY / CATEGORY NAV PILLS */}
      <nav className="galaxy-bar" aria-label="Galaxy Navigation">
        <button
          className={`galaxy-pill ${activeGalaxyId === null ? 'active' : ''}`}
          onClick={onResetOverview}
        >
          <Compass size={12} />
          Universe
        </button>
        {galaxies.map((g) => (
          <button
            key={g.id}
            className={`galaxy-pill ${activeGalaxyId === g.id ? 'active' : ''}`}
            onClick={() => onFocusGalaxy(g)}
          >
            <span
              className="mini-dot"
              style={{ background: g.color, boxShadow: `0 0 8px ${g.glowColor}` }}
            />
            {g.name}
          </button>
        ))}
      </nav>

      {/* LEFT FLOATING NAVIGATION DOCK */}
      <div className="left-dock" role="toolbar" aria-label="Knowledge Navigation Tools">
        <button
          className={`dock-btn ${activeDock === 'trending' ? 'active' : ''}`}
          onClick={() => toggleTab('trending')}
          title="Hotwords & Trending Discoveries"
          aria-label="Hotwords and Trending"
        >
          <Flame size={17} />
        </button>
        <button
          className={`dock-btn ${activeDock === 'saved' ? 'active' : ''}`}
          onClick={() => toggleTab('saved')}
          title="Saved Topics"
          aria-label="Saved Topics"
        >
          <Bookmark size={17} />
          {savedNodes.length > 0 && <span className="dock-count">{savedNodes.length}</span>}
        </button>
        <button
          className={`dock-btn ${activeDock === 'history' ? 'active' : ''}`}
          onClick={() => toggleTab('history')}
          title="Research History"
          aria-label="Research History"
        >
          <History size={17} />
        </button>
        <button
          className="dock-btn"
          onClick={onOpenPdfStudio}
          title="PDF Research Studio"
          aria-label="PDF Research Studio"
        >
          <FileText size={17} />
          {pdfCount > 0 && <span className="dock-count">{pdfCount}</span>}
        </button>
        <button
          className={`dock-btn ${activeDock === 'config' ? 'active' : ''}`}
          onClick={() => toggleTab('config')}
          title="Research Configuration"
          aria-label="Research Configuration"
        >
          <Sliders size={17} />
        </button>
      </div>

      {/* FLOATING DOCK DRAWER (Non-obstructive) */}
      {activeDock && (
        <section className="dock-drawer" aria-label="Navigation Panel">
          <div className="dock-drawer-head">
            <h3>
              {activeDock === 'trending' && (
                <>
                  <Flame size={14} className="accent-gold" /> Hotwords & Trending
                </>
              )}
              {activeDock === 'saved' && (
                <>
                  <Bookmark size={14} className="accent-cyan" /> Saved Topics
                </>
              )}
              {activeDock === 'history' && (
                <>
                  <History size={14} className="accent-violet" /> Research History
                </>
              )}
              {activeDock === 'config' && (
                <>
                  <Sliders size={14} className="accent-blue" /> Research Configuration
                </>
              )}
            </h3>
            <button className="icon-btn" onClick={() => onSetDock(null)} aria-label="Close panel">
              <X size={15} />
            </button>
          </div>

          <div className="dock-drawer-body">
            {activeDock === 'trending' && (
              <div className="trending-list">
                {HOTWORD_TOPICS.map((hw) => {
                  const node = nodeMap.get(hw.nodeId);
                  if (!node) return null;
                  return (
                    <button
                      key={hw.nodeId}
                      className="drawer-item"
                      onClick={() => {
                        onSelectNode(node);
                        if (window.innerWidth < 768) onSetDock(null);
                      }}
                    >
                      <span className="mini-dot" style={{ background: node.color }} />
                      <div className="drawer-item-copy">
                        <strong>{hw.label}</strong>
                        <span>{node.category}</span>
                      </div>
                      <span className="pulse-badge">{hw.pulseTag}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {activeDock === 'saved' && (
              <div className="saved-list">
                {savedNodes.length === 0 ? (
                  <p className="empty-hint">Bookmark any celestial node to build your personal constellation.</p>
                ) : (
                  savedNodes.map((n) => (
                    <button
                      key={n.id}
                      className="drawer-item"
                      onClick={() => {
                        onSelectNode(n);
                        if (window.innerWidth < 768) onSetDock(null);
                      }}
                    >
                      <span className="mini-dot" style={{ background: n.color }} />
                      <div className="drawer-item-copy">
                        <strong>{n.name}</strong>
                        <span>
                          {n.category} · {n.type.replace('_', ' ')}
                        </span>
                      </div>
                    </button>
                  ))
                )}
              </div>
            )}

            {activeDock === 'history' && (
              <div className="history-list">
                {history.length === 0 ? (
                  <p className="empty-hint">Explored and newly researched topics will appear here.</p>
                ) : (
                  history.map((item, idx) => {
                    const node = nodeMap.get(item.nodeId);
                    return (
                      <button
                        key={`${item.nodeId}-${idx}`}
                        className="drawer-item"
                        onClick={() => {
                          if (node) onSelectNode(node);
                          if (window.innerWidth < 768) onSetDock(null);
                        }}
                      >
                        <Sparkles size={12} className="accent-cyan" />
                        <div className="drawer-item-copy">
                          <strong>{item.name}</strong>
                          <span>
                            {item.action} · {item.category}
                          </span>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            )}

            {activeDock === 'config' && (
              <div className="config-panel">
                <div className="config-group">
                  <span className="config-label">Universe Density (LOD Scale)</span>
                  <div className="segmented">
                    {(
                      [
                        ['curated', 'Core'],
                        ['expanded', '1.3k Nodes'],
                        ['deep_field', '3.5k Nodes']
                      ] as const
                    ).map(([val, label]) => (
                      <button
                        key={val}
                        className={config.fieldDensity === val ? 'active' : ''}
                        onClick={() => onUpdateConfig({ fieldDensity: val })}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="config-toggle">
                  <span>Ambient Starfield Motion</span>
                  <input
                    type="checkbox"
                    checked={config.ambientMotion}
                    onChange={(e) => onUpdateConfig({ ambientMotion: e.target.checked })}
                  />
                </label>

                <label className="config-toggle">
                  <span>Reduced Motion (Instant Camera)</span>
                  <input
                    type="checkbox"
                    checked={config.reducedMotion}
                    onChange={(e) => onUpdateConfig({ reducedMotion: e.target.checked })}
                  />
                </label>

                <label className="config-toggle">
                  <span>Orbital Rings</span>
                  <input
                    type="checkbox"
                    checked={config.showOrbits}
                    onChange={(e) => onUpdateConfig({ showOrbits: e.target.checked })}
                  />
                </label>

                <label className="config-toggle">
                  <span>Cross-Galaxy Filaments</span>
                  <input
                    type="checkbox"
                    checked={config.showCrossLinks}
                    onChange={(e) => onUpdateConfig({ showCrossLinks: e.target.checked })}
                  />
                </label>

                <label className="config-toggle">
                  <span>LOD Telemetry Bar</span>
                  <input
                    type="checkbox"
                    checked={config.showTelemetry}
                    onChange={(e) => onUpdateConfig({ showTelemetry: e.target.checked })}
                  />
                </label>

                <div className="config-group">
                  <span className="config-label">Auto-Connection Synthesis</span>
                  <div className="segmented">
                    <button
                      className={config.autoLinkDepth === 'focused' ? 'active' : ''}
                      onClick={() => onUpdateConfig({ autoLinkDepth: 'focused' })}
                    >
                      Focused
                    </button>
                    <button
                      className={config.autoLinkDepth === 'broad' ? 'active' : ''}
                      onClick={() => onUpdateConfig({ autoLinkDepth: 'broad' })}
                    >
                      Broad Cross-Link
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* BOTTOM CONTROLS: Zoom + Overview + Optional Telemetry */}
      <div className="bottom-controls">
        {config.showTelemetry && (
          <div className="telemetry-pill" aria-label="Level of detail telemetry">
            <span>{telemetry.lodTier}</span>
            <span className="dot-sep">·</span>
            <span>{telemetry.visibleNodes}/{telemetry.totalNodes.toLocaleString()} nodes</span>
            <span className="dot-sep hide-mobile">·</span>
            <span className="hide-mobile">{telemetry.fps} FPS</span>
          </div>
        )}
        <div className="zoom-group">
          <button className="zoom-btn" onClick={onZoomIn} title="Zoom in (+)" aria-label="Zoom in">
            <Plus size={15} />
          </button>
          <button className="zoom-btn" onClick={onZoomOut} title="Zoom out (-)" aria-label="Zoom out">
            <Minus size={15} />
          </button>
          <button
            className="zoom-btn"
            onClick={onResetOverview}
            title="Universe Overview (R)"
            aria-label="Universe Overview"
          >
            <Maximize2 size={14} />
          </button>
        </div>
      </div>
    </>
  );
};
