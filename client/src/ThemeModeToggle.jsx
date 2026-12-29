import React from 'react';
import { useLocale } from './i18n.jsx';

/** Shared, accessible light/dark switch with a moon-and-sun capsule treatment. */
export default function ThemeModeToggle({ theme = 'dark', onToggleTheme, className = '' }) {
  const { t } = useLocale();
  const isDark = theme === 'dark';
  const label = t(`Switch to ${isDark ? 'light' : 'dark'} mode`);

  return (
    <button
      type="button"
      role="switch"
      aria-checked={!isDark}
      aria-label={label}
      title={label}
      onClick={onToggleTheme}
      className={`relative inline-flex h-10 w-[76px] shrink-0 items-center rounded-full border border-light-border/80 bg-light-surface-muted/90 p-1 shadow-inner shadow-black/10 transition-colors duration-200 dark:border-dark-border/80 dark:bg-dark-surface-muted/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary ${className}`}
    >
      <span className="pointer-events-none absolute left-[13px] top-[9px] text-[8px] leading-none text-light-muted/70 dark:text-dark-muted/60" aria-hidden="true">✦</span>
      <span className="pointer-events-none absolute left-[25px] top-[23px] text-[6px] leading-none text-light-muted/70 dark:text-dark-muted/60" aria-hidden="true">✦</span>
      <span className="pointer-events-none absolute left-[7px] top-[25px] text-[5px] leading-none text-light-muted/70 dark:text-dark-muted/60" aria-hidden="true">✦</span>
      <span className="pointer-events-none absolute right-[9px] top-1/2 -translate-y-1/2 text-light-muted/65 dark:text-dark-muted/65" aria-hidden="true">
        <span className="material-symbols-outlined block text-[18px]">{isDark ? 'light_mode' : 'dark_mode'}</span>
      </span>
      <span
        className={`relative z-10 grid h-8 w-8 place-items-center rounded-full shadow-md ring-1 ring-black/5 transition-[transform,background-color,color] duration-200 ${
          isDark
            ? 'translate-x-0 bg-light-text text-light-surface dark:bg-dark-text dark:text-dark-canvas'
            : 'translate-x-8 bg-light-text text-light-surface dark:bg-dark-text dark:text-dark-canvas'
        }`}
        aria-hidden="true"
      >
        <span className="material-symbols-outlined text-[18px]">{isDark ? 'dark_mode' : 'light_mode'}</span>
      </span>
    </button>
  );
}
