import React, { useMemo, useState } from 'react';
import { AlertCircle, GitBranch, Plus, Sparkles, X } from 'lucide-react';
import { analyzeTopicPlacement } from '../state/useUniverseStore';
import type { AddTopicInput, AddTopicResult, CelestialNode } from '../types/universe';

interface AddTopicModalProps {
  isOpen: boolean;
  nodes: CelestialNode[];
  onClose: () => void;
  onSubmit: (input: AddTopicInput) => AddTopicResult;
  onFocusNode: (node: CelestialNode) => void;
}

const QUICK_DISCOVERIES = [
  {
    name: 'Neuromorphic Photonics',
    summary: 'Optical neural substrates performing matrix multiplication at the speed of light with sub-femtojoule switching.',
    tags: ['photonics', 'transformers', 'neural', 'inference']
  },
  {
    name: 'Quantum Gravity Analogues',
    summary: 'Bose-Einstein condensates and superconducting circuits simulating Hawking horizons in laboratory setups.',
    tags: ['gravity', 'entropy', 'quantum', 'superconductor']
  },
  {
    name: 'Epigenetic Reprogramming',
    summary: 'Partial Yamanaka-factor chromatin reset restoring youthful transcriptional states without losing cell identity.',
    tags: ['genomics', 'crispr', 'folding', 'biology']
  }
];

export const AddTopicModal: React.FC<AddTopicModalProps> = ({
  isOpen,
  nodes,
  onClose,
  onSubmit,
  onFocusNode
}) => {
  const [name, setName] = useState('');
  const [summary, setSummary] = useState('');
  const [tagsRaw, setTagsRaw] = useState('');
  const [duplicateAlert, setDuplicateAlert] = useState<AddTopicResult | null>(null);

  const parsedTags = useMemo(
    () => tagsRaw.split(',').map((t) => t.trim()).filter(Boolean),
    [tagsRaw]
  );

  const autoPreview = useMemo(() => {
    if (!name.trim()) return null;
    return analyzeTopicPlacement(name, summary, parsedTags, nodes);
  }, [name, summary, parsedTags, nodes]);

  if (!isOpen) return null;

  const applyPreset = (preset: (typeof QUICK_DISCOVERIES)[number]) => {
    setName(preset.name);
    setSummary(preset.summary);
    setTagsRaw(preset.tags.join(', '));
    setDuplicateAlert(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const res = onSubmit({
      name,
      summary,
      tags: parsedTags
    });

    if (res.status === 'duplicate') {
      setDuplicateAlert(res);
      return;
    }

    setName('');
    setSummary('');
    setTagsRaw('');
    setDuplicateAlert(null);
    onClose();
    onFocusNode(res.node);
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Add Topic to Knowledge Universe">
      <div className="add-modal">
        <div className="add-modal-header">
          <div className="add-title-wrap">
            <Sparkles size={16} className="accent-gold" />
            <div>
              <h2>Add Topic</h2>
              <p>Enter a topic — ASTRALIS automatically maps its galaxy, orbit, and correlations.</p>
            </div>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <div className="preset-strip">
          <span className="preset-label">Quick Seeds:</span>
          {QUICK_DISCOVERIES.map((p) => (
            <button key={p.name} type="button" className="preset-chip" onClick={() => applyPreset(p)}>
              <Plus size={12} /> {p.name}
            </button>
          ))}
        </div>

        {duplicateAlert && (
          <div className="duplicate-banner">
            <AlertCircle size={16} />
            <div className="duplicate-copy">
              <strong>Already exists in the universe: &ldquo;{duplicateAlert.node.name}&rdquo;</strong>
              <span>Duplicate creation prevented. Jump directly to the existing celestial object.</span>
            </div>
            <button
              type="button"
              className="btn-primary small"
              onClick={() => {
                const target = duplicateAlert.node;
                setDuplicateAlert(null);
                onClose();
                onFocusNode(target);
              }}
            >
              Locate Node
            </button>
          </div>
        )}

        <form className="add-form" onSubmit={handleSubmit}>
          <label>
            Topic Name *
            <input
              type="text"
              required
              autoFocus
              placeholder="e.g., Neuromorphic Photonics, Civic Microgrids, Epigenetic Clocks..."
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setDuplicateAlert(null);
              }}
            />
          </label>

          <label>
            Brief Explanation (optional)
            <textarea
              rows={2}
              placeholder="Short summary to sharpen automatic correlation..."
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
            />
          </label>

          <label>
            Keywords / Tags (optional)
            <input
              type="text"
              placeholder="photonics, transformers, energy..."
              value={tagsRaw}
              onChange={(e) => setTagsRaw(e.target.value)}
            />
          </label>

          {autoPreview && (
            <div className="auto-correlation-card">
              <div className="auto-corr-head">
                <GitBranch size={13} className="accent-cyan" />
                <span>Auto-Detected Placement &amp; Correlations</span>
              </div>
              <div className="auto-corr-row">
                <span className="category-chip primary">
                  <span className="mini-dot" style={{ background: autoPreview.galaxy.color }} />
                  {autoPreview.galaxy.name}
                </span>
                <span className="auto-tier-pill">
                  {autoPreview.inferredType.replace('_', ' ')}
                </span>
              </div>
              {autoPreview.correlatedNodes.length > 0 && (
                <div className="auto-corr-links">
                  <span className="auto-corr-label">Will link with:</span>
                  <div className="related-list">
                    {autoPreview.correlatedNodes.map((n) => (
                      <span key={n.id} className="auto-link-chip">
                        <span className="mini-dot" style={{ background: n.color }} />
                        {n.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="add-form-footer">
            <button type="button" className="btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              <Sparkles size={14} />
              Ignite in Universe
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
