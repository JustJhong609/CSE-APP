import React from 'react';
import {
  Award,
  BookCheck,
  BookOpen,
  Brain,
  Calculator,
  ClipboardCheck,
  Compass,
  Crown,
  Flame,
  Scale,
  ShieldCheck,
  Sparkles,
  Star,
  Swords,
  Trophy,
  Percent,
} from 'lucide-react';
import type { BadgeIconName, BadgeTier } from '../lib/gamification';

interface BadgeMedallionProps {
  icon: BadgeIconName;
  tier: BadgeTier;
  unlocked: boolean;
  size?: number;
}

const TIER_STYLES: Record<BadgeTier, { bg: string; stroke: string; fg: string }> = {
  bronze: {
    bg: 'rgba(180, 106, 48, 0.16)',
    stroke: '#B46A30',
    fg: '#B46A30',
  },
  silver: {
    bg: 'rgba(110, 125, 145, 0.18)',
    stroke: '#7B8A9E',
    fg: '#64748B',
  },
  gold: {
    bg: 'var(--color-gold-bg)',
    stroke: 'var(--color-gold)',
    fg: 'var(--color-gold)',
  },
  teal: {
    bg: 'var(--color-primary-soft)',
    stroke: 'var(--color-primary)',
    fg: 'var(--color-primary)',
  },
};

const ICON_MAP: Record<BadgeIconName, React.FC<{ size?: number }>> = {
  percent: Percent,
  scale: Scale,
  brain: Brain,
  bookOpen: BookOpen,
  clipboardCheck: ClipboardCheck,
  flame: Flame,
  swords: Swords,
  star: Star,
  calculator: Calculator,
  shieldCheck: ShieldCheck,
  trophy: Trophy,
  sparkles: Sparkles,
  bookCheck: BookCheck,
  compass: Compass,
  crown: Crown,
  award: Award,
};

export const BadgeMedallion: React.FC<BadgeMedallionProps> = ({
  icon,
  tier,
  unlocked,
  size = 44,
}) => {
  const IconComp = ICON_MAP[icon] || Award;
  const palette = unlocked
    ? TIER_STYLES[tier]
    : {
        bg: 'var(--color-bg)',
        stroke: 'var(--color-border)',
        fg: 'var(--color-muted)',
      };
  const iconSize = Math.round(size * 0.45);

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'relative',
        width: size,
        height: size,
        flexShrink: 0,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: unlocked ? 1 : 0.65,
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 44 44"
        fill="none"
        style={{ position: 'absolute', inset: 0 }}
      >
        <path
          d="M22 2.5L38.5 12V32L22 41.5L5.5 32V12L22 2.5Z"
          fill={palette.bg}
          stroke={palette.stroke}
          strokeWidth={unlocked ? '2.2' : '1.6'}
          strokeDasharray={unlocked ? undefined : '3 2.5'}
          strokeLinejoin="round"
        />
        {unlocked && (
          <path
            d="M22 6.5L35 14V30L22 37.5L9 30V14L22 6.5Z"
            stroke={palette.stroke}
            strokeOpacity="0.3"
            strokeWidth="1"
            strokeLinejoin="round"
          />
        )}
      </svg>
      <span style={{ position: 'relative', color: palette.fg, display: 'inline-flex' }}>
        <IconComp size={iconSize} />
      </span>
    </div>
  );
};
