import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Calendar,
  GitBranch,
  Layers,
  Sparkles,
  Workflow,
  X
} from 'lucide-react';
import type { CelestialEdge, CelestialNode } from '../types/universe';
import { DiagramRenderer } from './DiagramRenderer';
import { FlowchartLecture } from './FlowchartLecture';

interface DetailModalProps {
  node: CelestialNode | null;
  related: Array<{ node: CelestialNode; edge: CelestialEdge }>;
  secondaryGalaxies: CelestialNode[];
  isSaved: boolean;
  onClose: () => void;
  onToggleSave: (nodeId: string) => void;
  onNavigateNode: (node: CelestialNode) => void;
}

export const DetailModal: React.FC<DetailModalProps> = ({
  node,
  related,
  secondaryGalaxies,
  isSaved,
  onClose,
  onToggleSave,
  onNavigateNode
}) => {
  const [activeTab, setActiveTab] = useState<'lecture' | 'overview'>('lecture');
  const [activeDiagramIdx, setActiveDiagramIdx] = useState(0);

  useEffect(() => {
    setActiveTab('lecture');
    setActiveDiagramIdx(0);
  }, [node?.id]);

  if (!node) return null;

  const crossLinks = related.filter((r) => r.edge.kind === 'cross_galaxy');
  const localLinks = related.filter((r) => r.edge.kind !== 'cross_galaxy');
  const diagram = node.diagrams[activeDiagramIdx] ?? node.diagrams[0];

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={`Detailed exploration of ${node.name}`}>
      <div className="detail-modal">
        <div className="detail-topbar">
          <div className="detail-breadcrumb">
            <span
              className="celestial-dot"
              style={{ background: node.color, boxShadow: `0 0 12px ${node.glowColor}` }}
            />
            <span>{node.category}</span>
            <span className="sep">/</span>
            <span className="tier-pill">{node.type.replace('_', ' ')}</span>
          </div>
          <div className="detail-top-actions">
            <button
              className={`btn-ghost ${isSaved ? 'active' : ''}`}
              onClick={() => onToggleSave(node.id)}
            >
              {isSaved ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
              {isSaved ? 'Saved' : 'Save Topic'}
            </button>
            <button className="icon-btn" onClick={onClose} aria-label="Exit detailed exploration">
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="detail-body">
          <header className="detail-hero">
            <div className="detail-hero-row">
              <div>
                <h1>{node.name}</h1>
                <p className="detail-summary">{node.summary}</p>
              </div>
              <div className="detail-mode-tabs" role="tablist" aria-label="Study mode">
                <button
                  role="tab"
                  aria-selected={activeTab === 'lecture'}
                  className={activeTab === 'lecture' ? 'active' : ''}
                  onClick={() => setActiveTab('lecture')}
                >
                  <Workflow size={14} /> Flowchart Lecture
                </button>
                <button
                  role="tab"
                  aria-selected={activeTab === 'overview'}
                  className={activeTab === 'overview' ? 'active' : ''}
                  onClick={() => setActiveTab('overview')}
                >
                  <BookOpen size={14} /> Overview &amp; Connections
                </button>
              </div>
            </div>
            <div className="detail-meta-strip">
              <span>
                <Calendar size={13} /> Researched {node.researchDate}
              </span>
              <span>
                <Sparkles size={13} /> Significance {node.importanceScore}/100
              </span>
              {secondaryGalaxies.length > 0 && (
                <span>
                  <GitBranch size={13} /> Bridges {secondaryGalaxies.map((g) => g.name).join(', ')}
                </span>
              )}
            </div>
          </header>

          {activeTab === 'lecture' ? (
            <FlowchartLecture
              node={node}
              related={related}
              onNavigateNode={(rel) => {
                onNavigateNode(rel);
              }}
            />
          ) : (
            <div className="detail-grid">
            <div className="detail-col">
              <section className="detail-card">
                <h3>
                  <BookOpen size={14} /> Research Synthesis
                </h3>
                <p className="detail-importance">{node.importance}</p>
                <ul className="deep-notes">
                  {node.deepNotes.map((note, idx) => (
                    <li key={idx}>{note}</li>
                  ))}
                </ul>
                {node.tags.length > 0 && (
                  <div className="tag-row">
                    {node.tags.map((tag) => (
                      <span key={tag} className="tag-pill">
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </section>

              {node.references.length > 0 && (
                <section className="detail-card">
                  <h3>References & Primary Literature</h3>
                  <ul className="ref-list">
                    {node.references.map((r, idx) => (
                      <li key={idx}>
                        <span className="ref-title">{r.title}</span>
                        <span className="ref-meta">
                          {r.authors} · {r.year} · {r.venue}
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>

            <div className="detail-col">
              {diagram && (
                <section className="detail-card">
                  <div className="detail-card-head">
                    <h3>
                      <Layers size={14} /> Research Diagrams
                    </h3>
                    {node.diagrams.length > 1 && (
                      <div className="diagram-tabs">
                        {node.diagrams.map((d, idx) => (
                          <button
                            key={d.id}
                            className={idx === activeDiagramIdx ? 'active' : ''}
                            onClick={() => setActiveDiagramIdx(idx)}
                          >
                            {idx + 1}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <DiagramRenderer diagram={diagram} accentColor={node.color} />
                </section>
              )}

              <section className="detail-card">
                <h3>
                  <GitBranch size={14} /> Universe Connections ({related.length})
                </h3>
                {crossLinks.length > 0 && (
                  <div className="link-group">
                    <span className="link-group-label">Cross-Galaxy Bridges</span>
                    <div className="detail-links">
                      {crossLinks.map(({ node: rel, edge }) => (
                        <button
                          key={rel.id}
                          className="detail-link-row cross"
                          onClick={() => {
                            onClose();
                            onNavigateNode(rel);
                          }}
                        >
                          <div>
                            <strong>{rel.name}</strong>
                            <span>
                              {rel.category}
                              {edge.label ? ` · ${edge.label}` : ''}
                            </span>
                          </div>
                          <ArrowRight size={14} />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {localLinks.length > 0 && (
                  <div className="link-group">
                    <span className="link-group-label">Orbital & Local Concepts</span>
                    <div className="detail-links">
                      {localLinks.slice(0, 8).map(({ node: rel }) => (
                        <button
                          key={rel.id}
                          className="detail-link-row"
                          onClick={() => {
                            onClose();
                            onNavigateNode(rel);
                          }}
                        >
                          <div>
                            <strong>{rel.name}</strong>
                            <span>{rel.type.replace('_', ' ')}</span>
                          </div>
                          <ArrowRight size={14} />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            </div>
          </div>
          )}
        </div>
      </div>
    </div>
  );
};
