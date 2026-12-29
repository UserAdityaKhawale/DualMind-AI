import React from 'react';
import ThemeModeToggle from './ThemeModeToggle.jsx';
import { useLocale } from './i18n.jsx';

export function BrandMark({ size = 'md' }) {
  const box = size === 'sm' ? 'w-7 h-7' : 'w-8 h-8';
  return (
    <span className={`${box} rounded-md bg-dark-surface flex items-center justify-center shrink-0 overflow-hidden`}>
      <img src="/dualmind-wordmark.png" alt="" className="h-full w-full object-contain" />
    </span>
  );
}

export default function SiteHeader({ theme = 'dark', onToggleTheme, currentPath, onOpenMenu, workspaceMode = false }) {
  const { t } = useLocale();
  const path = (currentPath ?? (typeof window === 'undefined' ? '/' : window.location.pathname)).replace(/\/$/, '') || '/';

  const navItems = [
    { href: '/', label: t('Product') },
    { href: '/dashboard', label: t('Dashboard') },
    { href: '/debate', label: t('Workspace') },
    { href: '/history', label: t('History') },
    { href: '/settings', label: t('Settings') },
    { href: '/how-to-use', label: t('Docs') },
  ];

  return (
    <header className={`sticky top-0 z-40 px-gutter-sm pt-gutter-sm ${workspaceMode ? 'lg:hidden' : ''}`}>
      <div className="content-max h-14 flex items-center justify-between gap-4 rounded-full border border-light-border/55 dark:border-dark-border/55 bg-light-surface/45 dark:bg-dark-surface/45 backdrop-blur-2xl shadow-xl shadow-black/5 dark:shadow-black/20 ring-1 ring-white/15">
        <div className="flex items-center gap-3 min-w-0">
          {onOpenMenu && (
            <button
              type="button"
              onClick={onOpenMenu}
              aria-label={t('Open navigation menu')}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-md border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface dark:bg-dark-surface text-light-text-soft dark:text-dark-text-soft hover:text-light-text dark:hover:text-dark-text transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">menu</span>
            </button>
          )}
          <a href="/" className="flex items-center gap-2.5 rounded-md shrink-0">
            <BrandMark size="sm" />
            <span className="font-headline text-[15px] font-semibold tracking-tight text-light-text dark:text-dark-text">
              DualMind AI
            </span>
          </a>
        </div>

        <nav aria-label="Primary" className="hidden lg:flex items-center gap-1">
          {navItems.map((item) => {
            const active = path === item.href;
            return (
              <a
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`px-3 py-1.5 rounded-md text-[13px] font-medium transition-colors duration-150 ${
                  active
                    ? 'text-light-text dark:text-dark-text bg-light-surface-raised/80 dark:bg-dark-surface-raised/80 shadow-sm'
                    : 'text-light-muted dark:text-dark-muted hover:text-light-text dark:hover:text-dark-text hover:bg-light-surface-raised/60 dark:hover:bg-dark-surface-raised/60'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          {!workspaceMode && <ThemeModeToggle theme={theme} onToggleTheme={onToggleTheme} />}
          {!workspaceMode && (
            <a href="/debate" className="btn-primary !min-h-9 !rounded-full !border !border-light-border/60 dark:!border-dark-border/60 !bg-light-primary/90 dark:!bg-dark-primary/90 !px-3.5 !text-[13px] !shadow-md !shadow-black/10 dark:!shadow-white/10 !ring-1 !ring-inset !ring-white/20 transition-[filter,transform] hover:!brightness-105 active:!brightness-95">
              <span>{t('Open Workspace')}</span>
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">arrow_forward</span>
            </a>
          )}
        </div>
      </div>
    </header>
  );
}
