import React, { useMemo } from 'react';
import { sanitizeSvg } from '../lib/sanitizeSvg';

interface AbstractDiagramProps {
  svg: string;
  compact?: boolean;
  label?: string;
}

/**
 * Renders inline theme-aware SVG diagrams for Abstract Reasoning questions and choices.
 */
export const AbstractDiagram: React.FC<AbstractDiagramProps> = ({
  svg,
  compact = false,
  label = 'Abstract reasoning diagram',
}) => {
  const safeSvg = useMemo(() => sanitizeSvg(svg), [svg]);
  return (
    <div
      role="img"
      aria-label={label}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: compact ? 6 : 12,
        borderRadius: compact ? 10 : 14,
        background: compact ? 'transparent' : 'var(--color-bg)',
        border: compact ? 'none' : '1.5px solid var(--color-border)',
        color: 'var(--color-text)',
        maxWidth: '100%',
        overflowX: 'auto',
      }}
      dangerouslySetInnerHTML={{ __html: safeSvg }}
    />
  );
};
