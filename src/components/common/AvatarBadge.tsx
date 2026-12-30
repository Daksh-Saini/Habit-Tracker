import React from 'react';
import { useMeadowStore } from '../../store/useMeadowStore';

export const AvatarBadge: React.FC<{ size?: number; className?: string }> = ({
  size = 44,
  className,
}) => {
  const settings = useMeadowStore((s) => s.settings);
  const initials = settings.displayName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  if (settings.avatarType === 'upload' && settings.avatarDataUrl) {
    return (
      <img
        src={settings.avatarDataUrl}
        alt={settings.displayName}
        style={{ width: size, height: size }}
        className={`rounded-full object-cover border border-[var(--border-medium)] ${className || ''}`}
      />
    );
  }

  if (settings.avatarType === 'initials') {
    return (
      <div
        style={{ width: size, height: size }}
        className={`rounded-full bg-[var(--accent-walnut-soft)] text-[var(--accent-walnut)] font-display text-lg flex items-center justify-center border border-[var(--border-soft)] ${className || ''}`}
      >
        {initials || '·'}
      </div>
    );
  }

  // Illustrated warm botanical portrait matching the video palette
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={`rounded-full border border-[var(--border-soft)] shrink-0 ${className || ''}`}
      aria-label={`${settings.displayName}'s portrait`}
    >
      <circle cx="32" cy="32" r="32" fill="#EDE3D5" />
      <path d="M12 64 C14 48 22 44 32 44 C42 44 50 48 52 64 Z" fill="#829D84" />
      {/* Subtle botanical sprig */}
      <path d="M47 16 C51 20 51 27 46 31 C45 25 46 20 47 16 Z" fill="#A9B99D" />
      <path d="M51 24 C56 26 57 31 53 35 C51 30 50 27 51 24 Z" fill="#7D997A" />
      {/* Hair back */}
      <path d="M19 30 C18 17 24 11 32 11 C40 11 46 17 45 30 L47 41 C43 44 21 44 17 41 Z" fill="#4E3829" />
      {/* Face */}
      <ellipse cx="32" cy="29" rx="10.5" ry="12" fill="#F2D4BC" />
      {/* Neck */}
      <rect x="28.5" y="38" width="7" height="7" rx="3" fill="#EAC8AE" />
      {/* Hair bangs */}
      <path d="M21 27 C23 18 33 15 43 22 C41 16 36 12 31 12 C24 12 20 18 21 27 Z" fill="#4E3829" />
      {/* Eyes & gentle smile */}
      <circle cx="28" cy="29" r="1.2" fill="#3B2D23" />
      <circle cx="36" cy="29" r="1.2" fill="#3B2D23" />
      <circle cx="25.5" cy="32.2" r="2.2" fill="#E3A599" fillOpacity="0.45" />
      <circle cx="38.5" cy="32.2" r="2.2" fill="#E3A599" fillOpacity="0.45" />
      <path d="M29 34.5 Q32 37 35 34.5" stroke="#8C5947" strokeWidth="1.4" strokeLinecap="round" fill="none" />
    </svg>
  );
};
