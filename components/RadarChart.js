'use client';

import React from 'react';

export default function RadarChart({ criteria = [], size = 300 }) {
  if (!criteria || criteria.length === 0) return null;

  const center = size / 2;
  const radius = center * 0.72;
  const totalPoints = criteria.length;

  // Compute (x, y) coordinates for a given index and value (0-100)
  const getCoordinates = (index, value) => {
    const angle = (Math.PI * 2 / totalPoints) * index - Math.PI / 2;
    const distance = (value / 100) * radius;
    const x = center + distance * Math.cos(angle);
    const y = center + distance * Math.sin(angle);
    return { x, y };
  };

  // Grid levels (20, 40, 60, 80, 100)
  const levels = [20, 40, 60, 80, 100];

  // Polygon points for the actual data
  const dataPolygonPoints = criteria
    .map((c, i) => {
      const { x, y } = getCoordinates(i, c.score || 0);
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <div className="flex flex-col items-center">
      <div className="relative">
        <svg width={size} height={size} className="overflow-visible">
          
          {/* Background Concentric Polygon Rings */}
          {levels.map((level) => {
            const points = criteria
              .map((_, i) => {
                const { x, y } = getCoordinates(i, level);
                return `${x},${y}`;
              })
              .join(' ');
            return (
              <polygon
                key={level}
                points={points}
                fill="none"
                stroke="#E2E8F0"
                strokeWidth="1"
                strokeDasharray={level === 100 ? 'none' : '3,3'}
              />
            );
          })}

          {/* Radial Axis Lines */}
          {criteria.map((c, i) => {
            const { x, y } = getCoordinates(i, 100);
            return (
              <line
                key={i}
                x1={center}
                y1={center}
                x2={x}
                y2={y}
                stroke="#CBD5E1"
                strokeWidth="1.2"
              />
            );
          })}

          {/* Data Filled Polygon */}
          <polygon
            points={dataPolygonPoints}
            fill="rgba(0, 102, 255, 0.22)"
            stroke="#0066FF"
            strokeWidth="2.5"
            className="transition-all duration-700 ease-out"
          />

          {/* Data Points / Circles */}
          {criteria.map((c, i) => {
            const { x, y } = getCoordinates(i, c.score || 0);
            return (
              <g key={i}>
                <circle
                  cx={x}
                  cy={y}
                  r="5"
                  fill="#0066FF"
                  stroke="#FFFFFF"
                  strokeWidth="2"
                  className="shadow-sm transition-all duration-700 ease-out"
                />
              </g>
            );
          })}

          {/* Labels on outer perimeter */}
          {criteria.map((c, i) => {
            const { x, y } = getCoordinates(i, 122);
            const anchor = Math.abs(x - center) < 10 ? 'middle' : x > center ? 'start' : 'end';
            return (
              <text
                key={i}
                x={x}
                y={y}
                textAnchor={anchor}
                dominantBaseline="central"
                className="text-[10px] font-bold fill-slate-700"
              >
                {c.name.split('&')[0]} ({c.score})
              </text>
            );
          })}

        </svg>
      </div>

      {/* Breakdown Progress Bars below radar */}
      <div className="w-full mt-6 space-y-3">
        {criteria.map((c) => (
          <div key={c.key} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700">{c.name}</span>
              <span className="font-bold text-blue-600">{c.score} / 100</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
              <div
                className="bg-gradient-to-r from-blue-500 to-indigo-600 h-full rounded-full transition-all duration-700"
                style={{ width: `${Math.min(100, Math.max(5, c.score))}%` }}
              ></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
