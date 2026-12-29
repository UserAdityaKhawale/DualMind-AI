import React from 'react';
import { BrandMark } from './SiteHeader.jsx';
import { useLocale } from './i18n.jsx';

const NAV_GROUPS = [
  {
    label: 'Workspace',
    items: [
      { href: '/dashboard', icon: 'space_dashboard', label: 'Dashboard' },
      { href: '/debate', icon: 'compare_arrows', label: 'Compare workspace' },
    ],
  },
  {
    label: 'Library',
    items: [
      { href: '/history', icon: 'history', label: 'History' },
      { href: '/settings', icon: 'key', label: 'Settings & keys' },
    ],
  },
];

export default function WorkspaceSidebar({
  currentPath = '/debate',
  workspaceTab = 'compare',
  onSelectWorkspaceTab,
  onNewComparison,
  recentHistory = [],
  onOpenHistory,
}) {
  const { t } = useLocale();
  const normalizedPath = currentPath.replace(/\/$/, '') || '/';

  function isActive(item) {
    if (item.matchTab) return normalizedPath === '/debate' && workspaceTab === item.matchTab;
    if (item.href === '/debate') return normalizedPath === '/debate' && workspaceTab === 'compare';
    return item.href === normalizedPath;
  }

  return (
    <aside
      aria-label="Workspace navigation"
      className="hidden lg:flex lg:flex-col w-[260px] shrink-0 bg-light-surface/75 dark:bg-dark-surface/75 backdrop-blur-2xl border-r border-light-border-subtle/80 dark:border-dark-border-subtle/80 shadow-xl shadow-black/5 dark:shadow-black/20 px-3 py-4 min-h-screen sticky top-0 h-screen overflow-y-auto"
    >
      <div className="flex flex-col gap-5">
        <a href="/" className="flex items-center gap-2.5 px-2 py-2 rounded-xl border border-light-border-subtle/70 dark:border-dark-border-subtle/70 bg-light-surface/55 dark:bg-dark-surface/55">
          <BrandMark size="sm" />
          <span className="font-headline text-[14px] font-semibold text-light-text dark:text-dark-text tracking-tight">DualMind AI</span>
        </a>

        <button type="button" onClick={onNewComparison} className="btn-primary w-full justify-center !min-h-11">
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add</span>
          <span>{t('New comparison')}</span>
        </button>

        <nav aria-label="Workspace sections" className="flex flex-col gap-4">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="flex flex-col gap-1">
              <p className="px-3 pb-1 font-mono text-[10px] uppercase tracking-[0.14em] text-light-quiet dark:text-dark-quiet">{t(group.label)}</p>
              {group.items.map((item) => {
                const active = isActive(item);
                const targetTab = item.matchTab ?? 'compare';
                const handleClick = (event) => {
                  if ((item.matchTab || item.href === '/debate') && normalizedPath === '/debate' && onSelectWorkspaceTab) {
                    event.preventDefault();
                    onSelectWorkspaceTab(targetTab);
                  }
                };
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    onClick={handleClick}
                    className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-lg border text-[13px] font-medium transition-colors duration-150 ${
                      active
                        ? 'bg-light-surface-raised/85 dark:bg-dark-surface-raised/85 border-light-border dark:border-dark-border text-light-text dark:text-dark-text shadow-sm'
                        : 'border-transparent text-light-muted dark:text-dark-muted hover:text-light-text dark:hover:text-dark-text hover:bg-light-surface-raised/60 dark:hover:bg-dark-surface-raised/60'
                    }`}
                  >
                    <span className={`grid w-8 h-8 place-items-center rounded-md transition-colors ${active ? 'bg-light-surface dark:bg-dark-surface text-light-text dark:text-dark-text' : 'text-light-muted dark:text-dark-muted group-hover:text-light-text dark:group-hover:text-dark-text'}`}>
                      <span className="material-symbols-outlined text-[19px]" aria-hidden="true">{item.icon}</span>
                    </span>
                    <span>{t(item.label)}</span>
                    {active && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-light-primary dark:bg-dark-primary" aria-hidden="true" />}
                  </a>
                );
              })}
            </div>
          ))}
        </nav>

        {recentHistory.length > 0 && (
          <div className="pt-3 border-t border-light-border-subtle dark:border-dark-border-subtle flex flex-col gap-1">
            <p className="px-3 pb-1 font-mono text-[10px] uppercase tracking-[0.14em] text-light-quiet dark:text-dark-quiet">{t('Recent debates')}</p>
            {recentHistory.slice(0, 3).map((item) => (
              <button key={item.id} type="button" onClick={() => onOpenHistory?.(item)} title={item.prompt} className="text-left px-3 py-2 rounded-md text-[12px] text-light-muted dark:text-dark-muted hover:text-light-text dark:hover:text-dark-text hover:bg-light-surface-raised/60 dark:hover:bg-dark-surface-raised/60 truncate transition-colors">
                {item.prompt}
              </button>
            ))}
          </div>
        )}
      </div>

    </aside>
  );
}
