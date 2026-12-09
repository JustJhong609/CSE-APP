/**
 * Lightweight, zero-dependency SVG sanitizer for inline Abstract Reasoning diagrams.
 * Strips scripts, foreignObject/embeds, inline event handlers (on*=), and javascript: URLs.
 */
export function sanitizeSvg(raw: string): string {
  if (!raw || typeof raw !== 'string') return '';
  return raw
    .replace(/<(script|foreignObject|iframe|object|embed|link|meta)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<(script|foreignObject|iframe|object|embed|link|meta)\b[^>]*\/?>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|xlink:href)\s*=\s*(?:"\s*javascript:[^"]*"|'\s*javascript:[^']*')/gi, '');
}
