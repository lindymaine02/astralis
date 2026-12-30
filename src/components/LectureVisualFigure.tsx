import React, { useState } from 'react';
import { Maximize2, X } from 'lucide-react';
import type { LectureVisualFigure } from '../data/lectureGenerator';

interface LectureVisualFigureProps {
  figure: LectureVisualFigure;
  accentColor: string;
}

export const LectureVisualFigureView: React.FC<LectureVisualFigureProps> = ({
  figure,
  accentColor
}) => {
  const [expanded, setExpanded] = useState(false);

  const renderSvg = (large: boolean) => {
    const w = 520;
    const h = large ? 270 : 210;
    const labels = figure.labels;

    return (
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="lecture-figure-svg"
        role="img"
        aria-label={figure.title}
      >
        <defs>
          <linearGradient id={`fig-line-${figure.title.length}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={accentColor} stopOpacity="0.85" />
            <stop offset="60%" stopColor="#22d3ee" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#fbbf24" stopOpacity="0.9" />
          </linearGradient>
          <linearGradient id={`fig-area-${figure.title.length}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={accentColor} stopOpacity="0.32" />
            <stop offset="100%" stopColor={accentColor} stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Subtle cosmic coordinate grid */}
        {[0.25, 0.5, 0.75].map((f) => (
          <line
            key={`h-${f}`}
            x1="28"
            y1={h * f}
            x2={w - 28}
            y2={h * f}
            stroke="rgba(148,163,184,0.08)"
            strokeDasharray="3 5"
          />
        ))}

        {figure.kind === 'layered_stack' && (
          <g>
            {labels.slice(0, 4).map((lbl, idx) => {
              const stepH = (h - 46) / 4;
              const y = 22 + idx * stepH;
              const boxW = w - 92 - idx * 14;
              const x = (w - boxW) * 0.5;
              const isHighlight = idx === 1 || idx === 3;
              return (
                <g key={lbl + idx}>
                  <rect
                    x={x}
                    y={y}
                    width={boxW}
                    height={stepH - 9}
                    rx="10"
                    fill={isHighlight ? 'rgba(30, 58, 138, 0.42)' : 'rgba(15, 23, 42, 0.78)'}
                    stroke={idx === 3 ? '#fbbf24' : accentColor}
                    strokeOpacity={isHighlight ? 0.78 : 0.42}
                    strokeWidth="1.2"
                  />
                  <text
                    x={x + 14}
                    y={y + (stepH - 9) * 0.5 + 4}
                    fill="#94a3b8"
                    fontSize="10"
                    fontWeight="600"
                  >
                    L{idx + 1}
                  </text>
                  <text
                    x={w * 0.5}
                    y={y + (stepH - 9) * 0.5 + 4}
                    textAnchor="middle"
                    fill="#f1f5f9"
                    fontSize="12"
                    fontWeight="500"
                  >
                    {lbl}
                  </text>
                </g>
              );
            })}
          </g>
        )}

        {figure.kind === 'network_topology' && (() => {
          const cx = w * 0.5;
          const cy = h * 0.52;
          const pts = [
            { x: cx - 150, y: cy - 48 },
            { x: cx + 150, y: cy - 48 },
            { x: cx, y: cy + 68 }
          ];
          return (
            <g>
              <circle cx={cx} cy={cy} r={66} fill="none" stroke={accentColor} strokeOpacity="0.2" strokeDasharray="4 5" />
              {pts.map((pt, i) => (
                <g key={i}>
                  <line
                    x1={cx}
                    y1={cy}
                    x2={pt.x}
                    y2={pt.y}
                    stroke={`url(#fig-line-${figure.title.length})`}
                    strokeWidth="1.8"
                  />
                  <rect
                    x={pt.x - 74}
                    y={pt.y - 18}
                    width="148"
                    height="36"
                    rx="10"
                    fill="rgba(11, 18, 36, 0.92)"
                    stroke={accentColor}
                    strokeOpacity="0.6"
                  />
                  <text x={pt.x} y={pt.y + 4} textAnchor="middle" fill="#e2e8f0" fontSize="11" fontWeight="500">
                    {(labels[i + 1] ?? `Layer ${i + 1}`).slice(0, 22)}
                  </text>
                </g>
              ))}
              <circle cx={cx} cy={cy} r="28" fill="rgba(30, 58, 138, 0.65)" stroke="#38bdf8" strokeWidth="1.8" />
              <text x={cx} y={cy + 4} textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="600">
                {(labels[0] ?? 'Core').slice(0, 14)}
              </text>
            </g>
          );
        })()}

        {figure.kind === 'tradeoff_curve' && (
          <g>
            <line x1="58" y1={h - 36} x2={w - 36} y2={h - 36} stroke="rgba(148,163,184,0.4)" strokeWidth="1.2" />
            <line x1="58" y1="24" x2="58" y2={h - 36} stroke="rgba(148,163,184,0.4)" strokeWidth="1.2" />
            <path
              d={`M 74 ${h - 54} C 165 ${h - 60}, 270 ${h - 115}, 345 64 C 385 44, 430 38, ${w - 46} 36 L ${w - 46} ${h - 36} L 74 ${h - 36} Z`}
              fill={`url(#fig-area-${figure.title.length})`}
            />
            <path
              d={`M 74 ${h - 54} C 165 ${h - 60}, 270 ${h - 115}, 345 64 C 385 44, 430 38, ${w - 46} 36`}
              fill="none"
              stroke={`url(#fig-line-${figure.title.length})`}
              strokeWidth="2.4"
            />
            <circle cx="315" cy={h * 0.44} r="7" fill="#fbbf24" />
            <circle cx="315" cy={h * 0.44} r="14" fill="none" stroke="#fbbf24" strokeOpacity="0.45" />
            <text x="315" y={h * 0.44 - 18} textAnchor="middle" fill="#fde68a" fontSize="11" fontWeight="600">
              {labels[2] ?? 'Operating Sweet Spot'}
            </text>
            <text x={w * 0.54} y={h - 14} textAnchor="middle" fill="#94a3b8" fontSize="10.5">
              {labels[1] ?? 'Scale / Load'} →
            </text>
            <text
              x="24"
              y={h * 0.5}
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="10.5"
              transform={`rotate(-90 24 ${h * 0.5})`}
            >
              {labels[0] ?? 'Resilience'} →
            </text>
          </g>
        )}

        {figure.kind === 'scaling_chart' && (
          <g>
            <line x1="54" y1={h - 36} x2={w - 32} y2={h - 36} stroke="rgba(148,163,184,0.4)" strokeWidth="1.2" />
            <line x1="54" y1="24" x2="54" y2={h - 36} stroke="rgba(148,163,184,0.4)" strokeWidth="1.2" />
            {labels.slice(0, 4).map((lbl, idx) => {
              const barH = 38 + idx * (large ? 44 : 33);
              const x = 86 + idx * 104;
              const y = h - 36 - barH;
              return (
                <g key={lbl + idx}>
                  <rect
                    x={x}
                    y={y}
                    width="58"
                    height={barH}
                    rx="7"
                    fill={idx === 3 ? 'rgba(251, 191, 36, 0.28)' : 'rgba(56, 189, 248, 0.26)'}
                    stroke={idx === 3 ? '#fbbf24' : accentColor}
                    strokeWidth="1.4"
                  />
                  <text x={x + 29} y={h - 16} textAnchor="middle" fill="#cbd5e1" fontSize="10">
                    {lbl.slice(0, 14)}
                  </text>
                  <text x={x + 29} y={y - 7} textAnchor="middle" fill="#7dd3fc" fontSize="10" fontWeight="600">
                    {`${idx + 1}×`}
                  </text>
                </g>
              );
            })}
          </g>
        )}

        {figure.kind === 'lifecycle_cycle' && (() => {
          const cx = w * 0.5;
          const cy = h * 0.5;
          const rx = 148;
          const ry = large ? 76 : 58;
          const coords = [
            { x: cx, y: cy - ry },
            { x: cx + rx, y: cy },
            { x: cx, y: cy + ry },
            { x: cx - rx, y: cy }
          ];
          return (
            <g>
              <ellipse
                cx={cx}
                cy={cy}
                rx={rx}
                ry={ry}
                fill="none"
                stroke={`url(#fig-line-${figure.title.length})`}
                strokeWidth="2"
                strokeDasharray="6 5"
              />
              {coords.map((pt, idx) => (
                <g key={idx}>
                  <rect
                    x={pt.x - 68}
                    y={pt.y - 16}
                    width="136"
                    height="32"
                    rx="16"
                    fill="rgba(9, 15, 32, 0.94)"
                    stroke={idx === 3 ? '#fbbf24' : accentColor}
                    strokeWidth="1.3"
                  />
                  <text x={pt.x} y={pt.y + 4} textAnchor="middle" fill="#f1f5f9" fontSize="10.5" fontWeight="500">
                    {(labels[idx] ?? `Phase ${idx + 1}`).slice(0, 20)}
                  </text>
                </g>
              ))}
            </g>
          );
        })()}
      </svg>
    );
  };

  return (
    <>
      <figure className="lecture-figure-card">
        <div className="lecture-figure-head">
          <div>
            <span className="lecture-figure-title">{figure.title}</span>
            <span className="lecture-figure-metric">{figure.metricNote}</span>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setExpanded(true)}
            title="Expand visual figure"
            aria-label="Expand visual figure"
          >
            <Maximize2 size={13} />
          </button>
        </div>
        {renderSvg(false)}
        <figcaption className="lecture-figure-caption">{figure.caption}</figcaption>
      </figure>

      {expanded && (
        <div
          className="modal-backdrop figure-lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={figure.title}
          onClick={() => setExpanded(false)}
        >
          <div className="figure-lightbox" onClick={(e) => e.stopPropagation()}>
            <div className="lecture-figure-head">
              <div>
                <span className="lecture-figure-title">{figure.title}</span>
                <span className="lecture-figure-metric">{figure.metricNote}</span>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setExpanded(false)}
                aria-label="Close expanded figure"
              >
                <X size={16} />
              </button>
            </div>
            {renderSvg(true)}
            <p className="lecture-figure-caption">{figure.caption}</p>
          </div>
        </div>
      )}
    </>
  );
};
