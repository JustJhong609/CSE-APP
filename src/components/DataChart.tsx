import React from 'react';
import type { QuestionChartData } from '../types';

interface DataChartProps {
  data: QuestionChartData;
}

export const DataChart: React.FC<DataChartProps> = ({ data }) => {
  const maxVal = Math.max(1, ...data.bars.map((b) => b.value));

  return (
    <figure
      style={{
        margin: 0,
        padding: 12,
        borderRadius: 14,
        background: 'var(--color-bg)',
        border: '1.5px solid var(--color-border)',
      }}
    >
      <figcaption style={{ fontSize: 13, fontWeight: 800, marginBottom: 10 }}>
        {data.title} {data.unit ? `(${data.unit})` : ''}
      </figcaption>
      <svg
        viewBox="0 0 320 140"
        style={{ width: '100%', height: 'auto', display: 'block' }}
        role="img"
        aria-label={data.title}
      >
        {data.bars.map((bar, idx) => {
          const slotW = 300 / data.bars.length;
          const barW = Math.min(44, slotW * 0.62);
          const x = 10 + idx * slotW + (slotW - barW) / 2;
          const barH = Math.max(6, (bar.value / maxVal) * 90);
          const y = 112 - barH;
          return (
            <g key={bar.label}>
              <rect
                x={x}
                y={y}
                width={barW}
                height={barH}
                rx={6}
                fill="var(--color-primary)"
              />
              <text
                x={x + barW / 2}
                y={y - 5}
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill="var(--color-text)"
              >
                {bar.value}
              </text>
              <text
                x={x + barW / 2}
                y={130}
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill="var(--color-muted)"
              >
                {bar.label}
              </text>
            </g>
          );
        })}
      </svg>
    </figure>
  );
};
