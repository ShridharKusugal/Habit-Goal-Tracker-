import React, { useState } from 'react';
import { formatDisplayDate } from '../utils/dateUtils';

function buildSmoothPath(points) {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let path = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i === 0 ? i : i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2 < points.length ? i + 2 : i + 1];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
  }
  return path;
}

export default function WeeklyChart({
  weeklyProgress,
  chartRange,
  setChartRange,
  title = 'Weekly Progress',
  showFilters = true,
}) {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  const days = weeklyProgress?.days || [];
  const hasHabits = days.some((d) => d.total_habits > 0);

  const width = 560;
  const height = 215;
  const padLeft = 40;
  const padRight = 16;
  const padTop = 16;
  const padBottom = 38;
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  const points = days.map((day, idx) => {
    const x =
      days.length === 1
        ? padLeft + chartW / 2
        : padLeft + (idx / (days.length - 1)) * chartW;
    const pct = Math.min(100, Math.max(0, day.completion_percentage || 0));
    const y = padTop + chartH - (pct / 100) * chartH;
    return { x, y, pct, day };
  });

  const linePath = buildSmoothPath(points);
  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x} ${padTop + chartH} L ${points[0].x} ${padTop + chartH} Z`
      : '';

  const yTicks = [100, 75, 50, 25, 0];
  const hoveredPoint = hoveredIndex !== null ? points[hoveredIndex] : null;
  const isDense = days.length > 10;

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
      <div className="section-header" style={{ marginBottom: '8px' }}>
        <div>
          <h3 className="section-title">{title}</h3>
          <p className="section-subtitle">
            Average rate: {weeklyProgress?.average_completion_rate ?? 0}% · {weeklyProgress?.total_completions ?? 0} check-ins
          </p>
        </div>

        {showFilters && setChartRange && (
          <div className="segmented-control" role="tablist" aria-label="Progress timeframe">
            <button
              type="button"
              className={`segmented-btn ${chartRange === 'week' ? 'active' : ''}`}
              onClick={() => setChartRange('week')}
            >
              Mon–Sun
            </button>
            <button
              type="button"
              className={`segmented-btn ${chartRange === '7d' ? 'active' : ''}`}
              onClick={() => setChartRange('7d')}
            >
              7 Days
            </button>
            <button
              type="button"
              className={`segmented-btn ${chartRange === '30d' ? 'active' : ''}`}
              onClick={() => setChartRange('30d')}
            >
              30 Days
            </button>
          </div>
        )}
      </div>

      {!hasHabits ? (
        <div className="empty-state" style={{ padding: '36px 16px', marginTop: '8px' }}>
          <p className="empty-title" style={{ fontSize: '14px' }}>No active habits to chart</p>
          <p className="empty-desc" style={{ marginBottom: 0 }}>
            Add an active habit and log completions to view your progress trend.
          </p>
        </div>
      ) : (
        <div className="chart-container">
          {hoveredPoint && (
            <div
              className="chart-tooltip"
              style={{
                left: `${Math.min(88, Math.max(12, (hoveredPoint.x / width) * 100))}%`,
                top: `${(hoveredPoint.y / height) * 100}%`,
              }}
            >
              {hoveredPoint.day.day_name} ({formatDisplayDate(hoveredPoint.day.date, { month: 'short', day: 'numeric' })}):{' '}
              <strong>{Math.round(hoveredPoint.pct)}%</strong> ({hoveredPoint.day.completed_count}/{hoveredPoint.day.total_habits})
            </div>
          )}

          <svg
            viewBox={`0 0 ${width} ${height}`}
            style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible' }}
            onMouseLeave={() => setHoveredIndex(null)}
          >
            <defs>
              <linearGradient id="habitflowChartArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.18" />
                <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.01" />
              </linearGradient>
            </defs>

            {yTicks.map((tick) => {
              const y = padTop + chartH - (tick / 100) * chartH;
              return (
                <g key={tick}>
                  <line
                    x1={padLeft}
                    y1={y}
                    x2={width - padRight}
                    y2={y}
                    stroke="var(--border)"
                    strokeWidth="1"
                  />
                  <text
                    x={padLeft - 8}
                    y={y + 4}
                    textAnchor="end"
                    fill="var(--text-muted)"
                    fontSize="11"
                    fontWeight="500"
                  >
                    {tick}%
                  </text>
                </g>
              );
            })}

            {areaPath && <path d={areaPath} fill="url(#habitflowChartArea)" />}

            {linePath && (
              <path
                d={linePath}
                fill="none"
                stroke="var(--primary)"
                strokeWidth="2.25"
                strokeLinecap="round"
              />
            )}

            {points.map((pt, idx) => {
              const isHovered = hoveredIndex === idx;
              const showLabel = !isDense || idx === 0 || idx === points.length - 1 || idx % 5 === 0;
              return (
                <g
                  key={pt.day.date}
                  style={{ cursor: 'pointer' }}
                  onMouseEnter={() => setHoveredIndex(idx)}
                >
                  <rect
                    x={pt.x - (isDense ? 8 : 22)}
                    y={padTop}
                    width={isDense ? 16 : 44}
                    height={chartH + 30}
                    fill="transparent"
                  />

                  {isHovered && (
                    <line
                      x1={pt.x}
                      y1={pt.y}
                      x2={pt.x}
                      y2={padTop + chartH}
                      stroke="var(--primary-border)"
                      strokeDasharray="3 3"
                    />
                  )}

                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isHovered ? 5 : isDense ? 2.8 : 4}
                    fill={isHovered ? 'var(--primary)' : 'var(--bg-card)'}
                    stroke="var(--primary)"
                    strokeWidth="2"
                  />

                  {showLabel && (
                    <>
                      <text
                        x={pt.x}
                        y={padTop + chartH + 16}
                        textAnchor="middle"
                        fill="var(--text-secondary)"
                        fontSize="11"
                        fontWeight="600"
                      >
                        {isDense
                          ? formatDisplayDate(pt.day.date, { month: 'short', day: 'numeric' })
                          : pt.day.day_name}
                      </text>
                      {!isDense && (
                        <text
                          x={pt.x}
                          y={padTop + chartH + 30}
                          textAnchor="middle"
                          fill="var(--text-muted)"
                          fontSize="10"
                          fontWeight="500"
                        >
                          {formatDisplayDate(pt.day.date, { month: 'short', day: 'numeric' })}
                        </text>
                      )}
                    </>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      )}
    </div>
  );
}
