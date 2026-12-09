import React from 'react';
import katex from 'katex';

interface MathTextProps {
  text: string;
}

function renderLatex(latex: string): string {
  try {
    return katex.renderToString(latex, {
      throwOnError: false,
      strict: false,
      output: 'htmlAndMathml',
    });
  } catch {
    return latex;
  }
}

/**
 * Renders:
 * 1. Explicit LaTeX wrapped in $...$ via KaTeX (roots, exponents, algebra, stacked fractions)
 * 2. Plain inline fractions (e.g. 13/12, 2/3) and mixed numbers (e.g. 1 1/4) as stacked KaTeX fractions
 */
export const MathText: React.FC<MathTextProps> = ({ text }) => {
  // Split on $...$ LaTeX segments first
  const segments = text.split(/(\$[^$]+\$)/g);

  return (
    <>
      {segments.map((seg, sIdx) => {
        if (seg.startsWith('$') && seg.endsWith('$') && seg.length > 2) {
          const latex = seg.slice(1, -1);
          return (
            <span
              key={`k-${sIdx}`}
              dangerouslySetInnerHTML={{ __html: renderLatex(latex) }}
            />
          );
        }

        // Convert plain fractions like "1 1/4" or "13/12" to KaTeX \frac
        const regex = /(\b\d+\s+)?(\b\d+)\/(\d+\b)/g;
        const parts: React.ReactNode[] = [];
        let lastIndex = 0;
        let match: RegExpExecArray | null;
        let fKey = 0;

        while ((match = regex.exec(seg)) !== null) {
          if (match.index > lastIndex) {
            parts.push(seg.slice(lastIndex, match.index));
          }
          const whole = match[1]?.trim();
          const num = match[2];
          const den = match[3];
          const latex = whole ? `${whole}\\frac{${num}}{${den}}` : `\\frac{${num}}{${den}}`;

          parts.push(
            <span
              key={`f-${sIdx}-${fKey++}`}
              style={{ margin: '0 1px' }}
              dangerouslySetInnerHTML={{ __html: renderLatex(latex) }}
            />
          );
          lastIndex = regex.lastIndex;
        }

        if (lastIndex < seg.length) {
          parts.push(seg.slice(lastIndex));
        }

        return <React.Fragment key={`t-${sIdx}`}>{parts}</React.Fragment>;
      })}
    </>
  );
};
