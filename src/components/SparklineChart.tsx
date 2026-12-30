import React, { useState } from 'react';
import { PriceHistoryPoint } from '../services/types';

interface SparklineChartProps {
  points: PriceHistoryPoint[];
  targetPriceHkd: number;
  isHit: boolean;
}

export const SparklineChart: React.FC<SparklineChartProps> = ({
  points,
  targetPriceHkd,
  isHit
}) => {
  const [activeIdx, setActiveIdx] = useState<number>(Math.max(0, points.length - 1));

  if (!points.length) return null;

  const width = 280;
  const height = 74;
  const padX = 12;
  const padY = 12;

  const prices = points.map((p) => p.priceHkd);
  const minVal = Math.min(...prices, targetPriceHkd) * 0.96;
  const maxVal = Math.max(...prices, targetPriceHkd) * 1.04;
  const range = Math.max(1, maxVal - minVal);

  const getX = (index: number) =>
    points.length === 1
      ? width / 2
      : padX + (index / (points.length - 1)) * (width - padX * 2);

  const getY = (val: number) =>
    height - padY - ((val - minVal) / range) * (height - padY * 2);

  const coords = points.map((p, i) => ({
    x: getX(i),
    y: getY(p.priceHkd),
    point: p
  }));

  const linePath = coords
    .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');

  const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(
    height - padY
  ).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(height - padY).toFixed(1)} Z`;

  const targetY = getY(targetPriceHkd);
  const strokeColor = isHit ? '#0F8A5F' : '#005D5B';
  const fillColor = isHit ? 'rgba(15, 138, 95, 0.12)' : 'rgba(0, 93, 91, 0.09)';
  const selected = coords[Math.min(activeIdx, coords.length - 1)];

  return (
    <div className="sparkline-box">
      <div className="sparkline-header">
        <span className="sparkline-title">過去 7 日價格趨勢</span>
        <span className="sparkline-readout">
          {selected.point.date}：<strong>HK${selected.point.priceHkd.toLocaleString()}</strong>
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="sparkline-svg"
        role="img"
        aria-label="過去 7 日機票價格趨勢圖"
      >
        {/* Target price dashed threshold */}
        <line
          x1={padX}
          x2={width - padX}
          y1={targetY}
          y2={targetY}
          stroke="#D9483B"
          strokeWidth="1.2"
          strokeDasharray="4 3"
          opacity="0.72"
        />

        {/* Soft area fill */}
        <path d={areaPath} fill={fillColor} />

        {/* Trend line */}
        <path
          d={linePath}
          fill="none"
          stroke={strokeColor}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Interactive nodes */}
        {coords.map((c, idx) => {
          const isSelected = idx === activeIdx;
          return (
            <g
              key={c.point.fullDate}
              className="sparkline-node"
              onMouseEnter={() => setActiveIdx(idx)}
              onClick={() => setActiveIdx(idx)}
            >
              <circle cx={c.x} cy={c.y} r="10" fill="transparent" />
              <circle
                cx={c.x}
                cy={c.y}
                r={isSelected ? 4.2 : 2.6}
                fill={isSelected ? '#FFFFFF' : strokeColor}
                stroke={strokeColor}
                strokeWidth={isSelected ? 2.2 : 1}
              />
            </g>
          );
        })}
      </svg>

      <div className="sparkline-footer">
        <span>{points[0].date}</span>
        <span className="sparkline-target-legend">虛線：目標價 HK${targetPriceHkd.toLocaleString()}</span>
        <span>{points[points.length - 1].date}</span>
      </div>
    </div>
  );
};
