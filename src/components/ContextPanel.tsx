import React from 'react';
import {
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Calendar,
  ChevronDown,
  ChevronUp,
  Compass,
  GitBranch,
  Layers,
  Sparkles,
  X
} from 'lucide-react';
import type { CelestialEdge, CelestialNode } from '../types/universe';
import { DiagramRenderer } from './DiagramRenderer';

interface ContextPanelProps {
  node: CelestialNode | null;
  related: Array<{ node: CelestialNode; edge: CelestialEdge }>;
  orderedChildren: CelestialNode[];
  secondaryGalaxies: CelestialNode[];
  isSaved: boolean;
  isCollapsed: boolean;
  childCount: number;
  onClose: () => void;
  onToggleSave: (nodeId: string) => void;
  onToggleCollapse: (nodeId: string) => void;
  onFocusNode: (node: CelestialNode) => void;
  onOpenDetail: (node: CelestialNode) => void;
}

const TYPE_LABELS: Record<CelestialNode['type'], string> = {
  galaxy: 'Galaxy · Subject Domain',
  solar_system: 'Solar System · Major Topic',
  planet: 'Planet · Subtopic',
  moon: 'Moon · Specific Concept',
  star: 'Star · Landmark Entity'
};

export const ContextPanel: React.FC<ContextPanelProps> = ({
  node,
  related,
  orderedChildren,
  secondaryGalaxies,
  isSaved,
  isCollapsed,
  childCount,
  onClose,
  onToggleSave,
  onToggleCollapse,
  onFocusNode,
  onOpenDetail
}) => {
  if (!node) return null;

  return (
    <aside className="context-panel" aria-label="Contextual Celestial Inspector">
      <div className="sheet-grabber" aria-hidden="true" />
      <div className="context-panel-header">
        <div className="context-type-row">
          <span
            className="celestial-dot"
            style={{ background: node.color, boxShadow: `0 0 10px ${node.glowColor}` }}
          />
          {node.orderPath && <span className="order-mini-badge">#{node.orderPath}</span>}
          <span className="context-type-badge">{TYPE_LABELS[node.type]}</span>
        </div>
        <button className="icon-btn" onClick={onClose} aria-label="Close inspector">
          <X size={16} />
        </button>
      </div>

      <h2 className="context-title">{node.name}</h2>

      <div className="context-categories">
        <span className="category-chip primary">{node.category}</span>
        {secondaryGalaxies.map((g) => (
          <button
            key={g.id}
            className="category-chip bridged"
            onClick={() => onFocusNode(g)}
            title={`Bridges to ${g.name}`}
          >
            <GitBranch size={11} />
            {g.name}
          </button>
        ))}
      </div>

      <div className="context-actions">
        <button className="btn-primary" onClick={() => onOpenDetail(node)}>
          <BookOpen size={14} />
          Study Flowchart Lecture
        </button>
        <button
          className={`btn-ghost ${isSaved ? 'active' : ''}`}
          onClick={() => onToggleSave(node.id)}
          title={isSaved ? 'Remove from Saved Topics' : 'Save Topic'}
        >
          {isSaved ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
          {isSaved ? 'Saved' : 'Save'}
        </button>
        {childCount > 0 && (
          <button
            className="btn-ghost"
            onClick={() => onToggleCollapse(node.id)}
            title={isCollapsed ? 'Expand Cluster' : 'Collapse Cluster'}
          >
            {isCollapsed ? <ChevronDown size={15} /> : <ChevronUp size={15} />}
            {isCollapsed ? `Expand (${childCount})` : 'Collapse'}
          </button>
        )}
      </div>

      <div className="context-scroll">
        <section className="context-section">
          <h3>Explanation</h3>
          <p>{node.summary}</p>
        </section>

        <section className="context-section">
          <h3>
            <Sparkles size={13} />
            Importance
            <span className="importance-score">{node.importanceScore}/100</span>
          </h3>
          <p>{node.importance}</p>
        </section>

        {orderedChildren.length > 0 && (
          <section className="context-section">
            <h3>
              <Layers size={13} />
              Recommended Study Order ({orderedChildren.length})
            </h3>
            <div className="ordered-subtopics">
              {orderedChildren.slice(0, 8).map((child) => (
                <button
                  key={child.id}
                  className="ordered-sub-row"
                  onClick={() => onFocusNode(child)}
                >
                  <span className="order-mini-badge">#{child.orderPath}</span>
                  <span className="ordered-sub-name">{child.name}</span>
                  <span className="ordered-sub-tier">{child.type.replace('_', ' ')}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {related.length > 0 && (
          <section className="context-section">
            <h3>
              <Compass size={13} />
              Related Concepts ({related.length})
            </h3>
            <div className="related-list">
              {related.slice(0, 8).map(({ node: rel, edge }) => (
                <button
                  key={rel.id}
                  className={`related-chip ${edge.kind === 'cross_galaxy' ? 'cross' : ''}`}
                  onClick={() => onFocusNode(rel)}
                >
                  <span className="mini-dot" style={{ background: rel.color }} />
                  <span className="related-name">{rel.name}</span>
                  {edge.kind === 'cross_galaxy' && (
                    <span className="cross-tag">Cross-Galaxy</span>
                  )}
                </button>
              ))}
            </div>
          </section>
        )}

        {node.diagrams.length > 0 && (
          <section className="context-section">
            <h3>
              <Layers size={13} />
              Research Diagrams ({node.diagrams.length})
            </h3>
            <DiagramRenderer diagram={node.diagrams[0]} accentColor={node.color} compact />
          </section>
        )}

        <section className="context-section meta-row">
          <div className="meta-item">
            <Calendar size={13} />
            <span>Research Date:</span>
            <strong>{node.researchDate}</strong>
          </div>
        </section>

        {node.references.length > 0 && (
          <section className="context-section">
            <h3>References</h3>
            <ul className="ref-list">
              {node.references.map((r, i) => (
                <li key={i}>
                  <span className="ref-title">{r.title}</span>
                  <span className="ref-meta">
                    {r.authors} ({r.year}) · {r.venue}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </aside>
  );
};
