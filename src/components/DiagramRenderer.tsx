import React from 'react';
import type { ResearchDiagram } from '../types/universe';

interface DiagramRendererProps {
  diagram: ResearchDiagram;
  accentColor: string;
  compact?: boolean;
}

export const DiagramRenderer: React.FC<DiagramRendererProps> = ({
  diagram,
  accentColor,
  compact = false
}) => {
  const items = diagram.nodes.slice(0, 5);
  const height = compact ? 132 : 210;
  const width = 420;

  return (
    <div className={`diagram-card ${compact ? 'compact' : ''}`}>
      <div className="diagram-header">
        <span className="diagram-title">{diagram.title}</span>
        <span className="diagram-kind">{diagram.kind}</span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="diagram-svg"
        role="img"
        aria-label={diagram.title}
      >
        <defs>
          <linearGradient id={`grad-${diagram.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={accentColor} stopOpacity="0.25" />
            <stop offset="50%" stopColor="#22d3ee" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#fbbf24" stopOpacity="0.45" />
          </linearGradient>
          <radialGradient id={`core-${diagram.id}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f8fafc" stopOpacity="0.95" />
            <stop offset="50%" stopColor={accentColor} stopOpacity="0.8" />
            <stop offset="100%" stopColor={accentColor} stopOpacity="0" />
          </radialGradient>
        </defs>

        {diagram.kind === 'orbital' && (() => {
          const cx = width * 0.5;
          const cy = height * 0.52;
          const rx = compact ? 128 : 146;
          const ry = compact ? 42 : 66;
          const satellites = items.slice(1);
          return (
            <g>
              <ellipse
                cx={cx}
                cy={cy}
                rx={rx}
                ry={ry}
                fill="none"
                stroke={accentColor}
                strokeOpacity="0.28"
                strokeDasharray="4 5"
              />
              <ellipse
                cx={cx}
                cy={cy}
                rx={rx * 0.56}
                ry={ry * 0.56}
                fill="none"
                stroke="#38bdf8"
                strokeOpacity="0.2"
              />
              <circle cx={cx} cy={cy} r={compact ? 16 : 22} fill={`url(#core-${diagram.id})`} />
              <text
                x={cx}
                y={cy + (compact ? 25 : 33)}
                textAnchor="middle"
                fill="#f8fafc"
                fontSize={compact ? 9.5 : 11}
                fontWeight="600"
              >
                {items[0] ?? 'Core'}
              </text>
              {satellites.map((label, idx) => {
                const ang = (idx / Math.max(1, satellites.length)) * Math.PI * 2 - Math.PI / 2;
                const sx = cx + Math.cos(ang) * rx;
                const sy = cy + Math.sin(ang) * ry;
                return (
                  <g key={label + idx}>
                    <line
                      x1={cx}
                      y1={cy}
                      x2={sx}
                      y2={sy}
                      stroke={accentColor}
                      strokeOpacity="0.35"
                      strokeWidth="1"
                    />
                    <circle cx={sx} cy={sy} r={compact ? 5.5 : 7} fill={accentColor} />
                    <circle cx={sx} cy={sy} r={compact ? 2.2 : 3} fill="#ffffff" />
                    <text
                      x={sx}
                      y={sy < cy ? sy - 11 : sy + 16}
                      textAnchor="middle"
                      fill="#cbd5e1"
                      fontSize={compact ? 8.8 : 10}
                    >
                      {label}
                    </text>
                  </g>
                );
              })}
            </g>
          );
        })()}

        {(diagram.kind === 'pathway' || diagram.kind === 'timeline') && (() => {
          const padX = 44;
          const step = items.length > 1 ? (width - padX * 2) / (items.length - 1) : 0;
          const cy = height * 0.48;
          return (
            <g>
              <line
                x1={padX}
                y1={cy}
                x2={width - padX}
                y2={cy}
                stroke={`url(#grad-${diagram.id})`}
                strokeWidth="2"
              />
              {items.map((label, idx) => {
                const x = padX + idx * step;
                const staggerY = idx % 2 === 0 ? -18 : 24;
                return (
                  <g key={label + idx}>
                    <circle cx={x} cy={cy} r={compact ? 9 : 11} fill={accentColor} fillOpacity="0.2" />
                    <circle cx={x} cy={cy} r={compact ? 4.5 : 5.5} fill={idx === items.length - 1 ? '#fbbf24' : accentColor} />
                    <text
                      x={x}
                      y={cy + staggerY}
                      textAnchor="middle"
                      fill="#e2e8f0"
                      fontSize={compact ? 8.6 : 10}
                      fontWeight="500"
                    >
                      {label}
                    </text>
                  </g>
                );
              })}
            </g>
          );
        })()}

        {diagram.kind === 'architecture' && (() => {
          const count = items.length;
          const boxW = Math.min(92, (width - 36 - (count - 1) * 10) / Math.max(1, count));
          const totalW = count * boxW + (count - 1) * 10;
          const startX = (width - totalW) * 0.5;
          const cy = height * 0.5;
          const boxH = compact ? 42 : 56;
          return (
            <g>
              {items.map((label, idx) => {
                const x = startX + idx * (boxW + 10);
                return (
                  <g key={label + idx}>
                    {idx < count - 1 && (
                      <line
                        x1={x + boxW}
                        y1={cy}
                        x2={x + boxW + 10}
                        y2={cy}
                        stroke="#38bdf8"
                        strokeOpacity="0.7"
                        strokeWidth="1.5"
                      />
                    )}
                    <rect
                      x={x}
                      y={cy - boxH / 2}
                      width={boxW}
                      height={boxH}
                      rx="8"
                      fill="rgba(15, 23, 42, 0.85)"
                      stroke={idx === count - 1 ? '#fbbf24' : accentColor}
                      strokeOpacity="0.65"
                      strokeWidth="1.1"
                    />
                    <text
                      x={x + boxW / 2}
                      y={cy + 3}
                      textAnchor="middle"
                      fill="#e2e8f0"
                      fontSize={compact ? 8.4 : 9.6}
                    >
                      {label.length > 15 ? `${label.slice(0, 14)}…` : label}
                    </text>
                  </g>
                );
              })}
            </g>
          );
        })()}
      </svg>
      <p className="diagram-caption">{diagram.caption}</p>
    </div>
  );
};
