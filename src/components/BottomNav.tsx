import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, BookOpen, Zap, RotateCcw, ClipboardCheck } from 'lucide-react';

export const BottomNav: React.FC = () => {
  const items = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/learn', label: 'Learn', icon: BookOpen },
    { to: '/practice', label: 'Practice', icon: Zap },
    { to: '/review', label: 'Review', icon: RotateCcw },
    { to: '/test', label: 'Test', icon: ClipboardCheck },
  ];

  return (
    <nav className="bottom-nav" aria-label="Main navigation">
      {items.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
        >
          <Icon size={22} strokeWidth={2.2} />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
};
