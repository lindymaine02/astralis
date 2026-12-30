import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  ExternalLink,
  Play,
  RotateCcw,
  Sparkles,
  Tv,
  X
} from 'lucide-react';
import {
  generateFlowchartLecture,
  type FlowchartLectureData,
  type LectureStage
} from '../data/lectureGenerator';
import type { CelestialEdge, CelestialNode } from '../types/universe';
import { LectureVisualFigureView } from './LectureVisualFigure';

interface FlowchartLectureProps {
  node?: CelestialNode;
  related?: Array<{ node: CelestialNode; edge: CelestialEdge }>;
  onNavigateNode?: (node: CelestialNode) => void;
  customLecture?: FlowchartLectureData;
  accentColor?: string;
}

const PROGRESS_KEY = 'astralis_lecture_progress_v1';

function loadProgressMap(): Record<string, string[]> {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    return raw ? (JSON.parse(raw) as Record<string, string[]>) : {};
  } catch {
    return {};
  }
}

function saveProgressMap(map: Record<string, string[]>): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(map));
  } catch {
    // ignore storage quota errors
  }
}

const NODE_POS: Record<string, { x: number; y: number; w: number; h: number }> = {
  'st-1': { x: 180, y: 40, w: 232, h: 50 },
  'st-2': { x: 180, y: 122, w: 232, h: 50 },
  'st-3': { x: 180, y: 210, w: 236, h: 56 },
  'st-4a': { x: 92, y: 306, w: 156, h: 54 },
  'st-4b': { x: 268, y: 306, w: 156, h: 54 },
  'st-5': { x: 180, y: 400, w: 232, h: 50 },
  'st-6': { x: 180, y: 486, w: 232, h: 50 }
};

export const FlowchartLecture: React.FC<FlowchartLectureProps> = ({
  node,
  related = [],
  onNavigateNode,
  customLecture,
  accentColor
}) => {
  const lecture = useMemo(() => {
    if (customLecture) return customLecture;
    if (node) return generateFlowchartLecture(node, related);
    return null;
  }, [customLecture, node, related]);

  const topicKey = lecture?.topicId ?? 'unknown';
  const color = accentColor ?? node?.color ?? '#38bdf8';

  const [activeIdx, setActiveIdx] = useState(0);
  const [activeEmbedId, setActiveEmbedId] = useState<string | null>(null);
  const [completedIds, setCompletedIds] = useState<string[]>(() => {
    const map = loadProgressMap();
    return map[topicKey] ?? [];
  });

  useEffect(() => {
    setActiveIdx(0);
    setActiveEmbedId(null);
    const map = loadProgressMap();
    setCompletedIds(map[topicKey] ?? []);
  }, [topicKey]);

  if (!lecture) return null;

  const activeStage: LectureStage = lecture.stages[activeIdx] ?? lecture.stages[0];

  const markStage = (stageId: string, done: boolean) => {
    setCompletedIds((prev) => {
      const next = done
        ? Array.from(new Set([...prev, stageId]))
        : prev.filter((id) => id !== stageId);
      const map = loadProgressMap();
      map[topicKey] = next;
      saveProgressMap(map);
      return next;
    });
  };

  const selectStageByIndex = (idx: number) => {
    const clamped = Math.max(0, Math.min(lecture.stages.length - 1, idx));
    setActiveIdx(clamped);
    setActiveEmbedId(null);
  };

  const handleNext = () => {
    markStage(activeStage.id, true);
    if (activeIdx < lecture.stages.length - 1) {
      selectStageByIndex(activeIdx + 1);
    }
  };

  const progressPct = Math.round((completedIds.length / lecture.stages.length) * 100);
  const isCompleted = completedIds.includes(activeStage.id);

  return (
    <div className="lecture-studio">
      <div className="lecture-banner">
        <div className="lecture-banner-copy">
          <div className="lecture-eyebrow">
            <BookOpen size={13} className="accent-cyan" />
            <span>Extensive Flowchart Lecture</span>
            <span className="dot-sep">·</span>
            <Clock size={12} />
            <span>~{lecture.estimatedMinutes} min deep study</span>
          </div>
          <p className="lecture-objective">{lecture.learningObjective}</p>
        </div>
        <div className="lecture-progress-box">
          <div className="lecture-progress-label">
            <span>Mastery Progress</span>
            <strong>
              {completedIds.length}/{lecture.stages.length} ({progressPct}%)
            </strong>
          </div>
          <div className="lecture-progress-track">
            <div
              className="lecture-progress-fill"
              style={{ width: `${progressPct}%`, background: color }}
            />
          </div>
        </div>
      </div>

      <div className="mobile-step-strip" role="tablist" aria-label="Lecture stages">
        {lecture.stages.map((st, idx) => {
          const isDone = completedIds.includes(st.id);
          const shortCode = st.id === 'st-4a' ? '4A' : st.id === 'st-4b' ? '4B' : `0${idx < 3 ? idx + 1 : idx}`;
          return (
            <button
              key={st.id}
              type="button"
              role="tab"
              aria-selected={idx === activeIdx}
              className={`mobile-step-pill ${idx === activeIdx ? 'active' : ''} ${isDone ? 'done' : ''}`}
              onClick={() => selectStageByIndex(idx)}
            >
              {isDone ? `✓ ${shortCode}` : shortCode}
            </button>
          );
        })}
      </div>

      <div className="lecture-split">
        <div className="flowchart-pane" aria-label="Interactive lecture flowchart">
          <div className="flowchart-pane-head">
            <span>Lecture Flowchart</span>
            <span className="flowchart-hint">Click any stage to jump</span>
          </div>

          <svg viewBox="0 0 360 540" className="flowchart-svg" role="img" aria-label={`${lecture.topicName} flowchart`}>
            <defs>
              <marker
                id={`arrow-flow-${topicKey}`}
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="rgba(125, 211, 252, 0.72)" />
              </marker>
              <marker
                id={`arrow-gold-${topicKey}`}
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="rgba(251, 191, 36, 0.78)" />
              </marker>
            </defs>

            <line x1="180" y1="65" x2="180" y2="95" stroke="rgba(125,211,252,0.55)" strokeWidth="1.6" markerEnd={`url(#arrow-flow-${topicKey})`} />
            <line x1="180" y1="147" x2="180" y2="180" stroke="rgba(125,211,252,0.55)" strokeWidth="1.6" markerEnd={`url(#arrow-flow-${topicKey})`} />

            <path
              d="M 145 238 C 120 258, 92 260, 92 277"
              fill="none"
              stroke="rgba(125,211,252,0.58)"
              strokeWidth="1.6"
              markerEnd={`url(#arrow-flow-${topicKey})`}
            />
            <path
              d="M 215 238 C 240 258, 268 260, 268 277"
              fill="none"
              stroke="rgba(167,139,250,0.62)"
              strokeWidth="1.6"
              markerEnd={`url(#arrow-flow-${topicKey})`}
            />

            <path
              d="M 92 333 C 92 358, 130 364, 152 374"
              fill="none"
              stroke="rgba(125,211,252,0.55)"
              strokeWidth="1.6"
              markerEnd={`url(#arrow-flow-${topicKey})`}
            />
            <path
              d="M 268 333 C 268 358, 230 364, 208 374"
              fill="none"
              stroke="rgba(167,139,250,0.58)"
              strokeWidth="1.6"
              markerEnd={`url(#arrow-flow-${topicKey})`}
            />

            <line x1="180" y1="425" x2="180" y2="459" stroke="rgba(125,211,252,0.55)" strokeWidth="1.6" markerEnd={`url(#arrow-flow-${topicKey})`} />

            <path
              d="M 64 486 C 12 486, 10 122, 61 122"
              fill="none"
              stroke="rgba(251, 191, 36, 0.55)"
              strokeWidth="1.4"
              strokeDasharray="4 4"
              markerEnd={`url(#arrow-gold-${topicKey})`}
            />
            <text x="16" y="310" fill="rgba(251,191,36,0.72)" fontSize="8.5" transform="rotate(-90 16 310)" textAnchor="middle">
              FEEDBACK LOOP
            </text>

            {lecture.stages.map((st, idx) => {
              const pos = NODE_POS[st.id];
              if (!pos) return null;
              const isActive = idx === activeIdx;
              const isDone = completedIds.includes(st.id);
              const strokeColor = isActive
                ? '#38bdf8'
                : isDone
                  ? '#2dd4bf'
                  : st.kind === 'decision'
                    ? '#fbbf24'
                    : 'rgba(148, 163, 184, 0.34)';
              const fillColor = isActive
                ? 'rgba(30, 58, 138, 0.62)'
                : isDone
                  ? 'rgba(15, 45, 52, 0.65)'
                  : 'rgba(11, 18, 36, 0.88)';
              const maxChars = st.kind === 'branch_a' || st.kind === 'branch_b' ? 21 : 27;
              const shortTitle = st.title.length > maxChars ? `${st.title.slice(0, maxChars - 1)}…` : st.title;

              return (
                <g
                  key={st.id}
                  className="flow-node-group"
                  onClick={() => selectStageByIndex(idx)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      selectStageByIndex(idx);
                    }
                  }}
                >
                  <rect
                    x={pos.x - pos.w / 2}
                    y={pos.y - pos.h / 2}
                    width={pos.w}
                    height={pos.h}
                    rx={st.kind === 'decision' ? 16 : 10}
                    fill={fillColor}
                    stroke={strokeColor}
                    strokeWidth={isActive ? 2 : 1.15}
                  />
                  <text
                    x={pos.x}
                    y={pos.y - 6}
                    textAnchor="middle"
                    fill={isActive ? '#7dd3fc' : st.kind === 'decision' ? '#fde68a' : '#94a3b8'}
                    fontSize="8.5"
                    fontWeight="600"
                    letterSpacing="0.06em"
                  >
                    {isDone ? `✓ ${st.stepLabel}` : st.stepLabel}
                  </text>
                  <text
                    x={pos.x}
                    y={pos.y + 11}
                    textAnchor="middle"
                    fill="#f1f5f9"
                    fontSize={st.kind === 'branch_a' || st.kind === 'branch_b' ? '9.8' : '11'}
                    fontWeight="600"
                  >
                    {shortTitle}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <article className="lecture-reader">
          <div className="reader-head">
            <span className="reader-step-badge">{activeStage.stepLabel}</span>
            <button
              className={`btn-ghost small ${isCompleted ? 'active' : ''}`}
              onClick={() => markStage(activeStage.id, !isCompleted)}
            >
              {isCompleted ? <CheckCircle2 size={14} /> : <Circle size={14} />}
              {isCompleted ? 'Mastered' : 'Mark Mastered'}
            </button>
          </div>

          <h2 className="reader-title">{activeStage.title}</h2>

          {/* Core Lecture Prose */}
          <div className="reader-prose">
            {activeStage.lectureBody.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>

          {/* Extensive Sub-Sections */}
          {(activeStage.subSections?.length ?? 0) > 0 && (
            <div className="reader-subsections">
              {activeStage.subSections.map((sub, i) => (
                <div key={i} className="reader-sub-card">
                  <h4>{sub.heading}</h4>
                  <p>{sub.content}</p>
                </div>
              ))}
            </div>
          )}

          {/* High-Resolution Visual Figure (with Lightbox Expand) */}
          {activeStage.visualFigure && (
            <LectureVisualFigureView figure={activeStage.visualFigure} accentColor={color} />
          )}

          {/* Key Terms Glossary */}
          {(activeStage.keyTerms?.length ?? 0) > 0 && (
            <div className="reader-block">
              <h4>
                <BookOpen size={13} className="accent-violet" /> Essential Terminology
              </h4>
              <div className="terms-grid">
                {activeStage.keyTerms.map((kt, i) => (
                  <div key={i} className="term-card">
                    <strong>{kt.term}</strong>
                    <span>{kt.definition}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Key Takeaways */}
          {(activeStage.keyPoints?.length ?? 0) > 0 && (
            <div className="reader-block">
              <h4>
                <Sparkles size={13} className="accent-cyan" /> Key Takeaways &amp; Structure
              </h4>
              <ul className="reader-bullets">
                {activeStage.keyPoints.map((pt, i) => (
                  <li key={i}>{pt}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Multimedia Video Lectures & YouTube Links */}
          {(activeStage.videos?.length ?? 0) > 0 && (
            <div className="reader-block">
              <h4>
                <Tv size={13} className="accent-gold" /> Video Lectures &amp; YouTube Resources
              </h4>

              {activeEmbedId && (
                <div className="video-embed-wrap">
                  <div className="video-embed-bar">
                    <span>Inline Video Player (YouTube No-Cookie)</span>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => setActiveEmbedId(null)}
                      aria-label="Close video player"
                    >
                      <X size={14} />
                    </button>
                  </div>
                  <iframe
                    className="video-iframe"
                    src={`https://www.youtube-nocookie.com/embed/${activeEmbedId}?rel=0`}
                    title="Lecture video player"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              )}

              <div className="video-list">
                {activeStage.videos.map((vid, idx) => (
                  <div key={idx} className="video-card">
                    <div className="video-card-copy">
                      <div className="video-meta-line">
                        <span className="video-channel">{vid.channel}</span>
                        <span className="video-dur">{vid.duration}</span>
                      </div>
                      <strong>{vid.title}</strong>
                      <p>{vid.summary}</p>
                    </div>
                    <div className="video-card-actions">
                      {vid.youtubeId && (
                        <button
                          type="button"
                          className="btn-primary small"
                          onClick={() => setActiveEmbedId(vid.youtubeId!)}
                        >
                          <Play size={12} /> Watch Here
                        </button>
                      )}
                      <a
                        className="btn-ghost small video-ext-link"
                        href={vid.youtubeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <ExternalLink size={12} /> YouTube
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeIdx === lecture.stages.length - 1 && related.length > 0 && onNavigateNode && (
            <div className="reader-next-topics">
              <span>Continue exploring connected topics:</span>
              <div className="related-list">
                {related.slice(0, 4).map(({ node: rel }) => (
                  <button
                    key={rel.id}
                    className="related-chip"
                    onClick={() => onNavigateNode(rel)}
                  >
                    {rel.orderPath && <span className="order-mini-badge">#{rel.orderPath}</span>}
                    <span className="mini-dot" style={{ background: rel.color }} />
                    {rel.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="reader-nav">
            <button
              className="btn-ghost"
              disabled={activeIdx === 0}
              onClick={() => selectStageByIndex(activeIdx - 1)}
            >
              <ArrowLeft size={14} /> Previous Step
            </button>
            {activeIdx < lecture.stages.length - 1 ? (
              <button className="btn-primary" onClick={handleNext}>
                Complete &amp; Next Step <ArrowRight size={14} />
              </button>
            ) : (
              <button
                className="btn-primary"
                onClick={() => {
                  markStage(activeStage.id, true);
                  selectStageByIndex(0);
                }}
              >
                <RotateCcw size={14} /> Finish &amp; Review from Step 1
              </button>
            )}
          </div>
        </article>
      </div>
    </div>
  );
};
