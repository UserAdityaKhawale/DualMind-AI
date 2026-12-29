import React, { useMemo, useState } from 'react';
import { PROVIDERS } from '../constants.js';
import { PageHeader } from './SharedUI.jsx';
import { useLocale } from '../i18n.jsx';

export default function HistoryPage({
  history,
  historySearch,
  setHistorySearch,
  historyError,
  modelsById,
  exportAllHistory,
  clearHistory,
  exportHistoryItem,
  deleteHistory,
  openHistory,
}) {
  const { t } = useLocale();
  const [providerFilter, setProviderFilter] = useState('all');
  const [previewEmpty, setPreviewEmpty] = useState(false);

  const filtered = useMemo(() => {
    if (previewEmpty) return [];
    const q = historySearch.trim().toLowerCase();
    return history.filter((item) => {
      if (providerFilter !== 'all') {
        const providersInItem = (item.selectedModels ?? []).map((id) => modelsById[id]?.provider);
        if (!providersInItem.includes(providerFilter)) return false;
      }
      if (!q) return true;
      const haystack = [
        item.prompt,
        item.synthesis?.text ?? '',
        ...(item.selectedModels ?? []).map((id) => `${id} ${modelsById[id]?.name ?? ''}`),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [history, historySearch, providerFilter, previewEmpty, modelsById]);

  return (
    <main className="flex-1 p-4 sm:p-6 lg:p-8 flex flex-col gap-6 min-w-0 max-w-[1100px] w-full mx-auto">
      <PageHeader
        eyebrow={t('Browser-local archive')}
        title={t('Debate history')}
        description={t('Saved locally in this browser’s IndexedDB. Provider API keys are never stored in history.')}
        actions={
          <>
            <button
              type="button"
              onClick={() => setPreviewEmpty((v) => !v)}
              className="btn-secondary !min-h-9 !px-3 !text-[13px]"
            >
              {t(previewEmpty ? 'Exit Empty Preview' : 'Preview Empty State')}
            </button>
            <button
              type="button"
              onClick={exportAllHistory}
              disabled={!history.length}
              className="btn-secondary !min-h-9 !px-3 !text-[13px]"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">download</span>
              <span>{t('Export all')}</span>
            </button>
            <button
              type="button"
              onClick={clearHistory}
              disabled={!history.length}
              className="btn-danger !min-h-9 !px-3 !text-[13px]"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">delete_sweep</span>
              <span>{t('Purge')}</span>
            </button>
          </>
        }
      />

      {/* Search & Provider Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <span
            className="material-symbols-outlined text-[18px] text-light-quiet dark:text-dark-quiet absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          >
            search
          </span>
          <input
            type="search"
            value={historySearch}
            onChange={(e) => setHistorySearch(e.target.value)}
            placeholder={t('Search prompts, models, or synthesized answers…')}
            aria-label={t('Search local debate history')}
            className="input-field pl-10"
          />
        </div>
        <select
          aria-label="Filter by AI provider"
          value={providerFilter}
          onChange={(e) => setProviderFilter(e.target.value)}
          className="input-field sm:w-[200px]"
        >
          <option value="all">{t('All Models')}</option>
          {PROVIDERS.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
      </div>

      {historyError && (
        <p className="text-[13px] text-light-danger dark:text-dark-danger" role="alert">
          {historyError}
        </p>
      )}

      <p className="font-mono text-[12px] text-light-muted dark:text-dark-muted tabular-nums">
        {previewEmpty
          ? 'Previewing empty state'
          : `${filtered.length} of ${history.length} ${history.length === 1 ? 'debate' : 'debates'} stored locally`}
      </p>

      {filtered.length === 0 ? (
        <div className="surface-card p-12 text-center flex flex-col items-center gap-3">
          <span className="material-symbols-outlined text-[32px] text-light-quiet dark:text-dark-quiet" aria-hidden="true">
            history
          </span>
          <h2 className="text-[16px] font-semibold text-light-text dark:text-dark-text">
            {previewEmpty
              ? t('No saved debates yet')
              : history.length
                ? t('No matching debates')
                : t('No saved debates yet')}
          </h2>
          <p className="text-[13px] text-light-muted dark:text-dark-muted max-w-md leading-relaxed">
            {previewEmpty
              ? 'This is how the archive appears when IndexedDB has no saved conversations.'
              : history.length
                ? 'Try clearing your search term or switching the provider filter.'
                : 'Completed comparison runs appear here automatically. Your history stays solely in this browser.'}
          </p>
          {!history.length || previewEmpty ? (
            <a href="/debate" className="btn-primary mt-2">
              <span>Start a Comparison</span>
            </a>
          ) : null}
        </div>
      ) : (
        <ul className="flex flex-col gap-3 list-none p-0 m-0">
          {filtered.map((item) => {
            const modelCount = item.selectedModels?.length ?? 0;
            const reviewCount = item.reviews?.length ?? 0;
            const synthLabel = item.synthesis?.status === 'success'
              ? 'Synthesized'
              : item.status === 'partial'
                ? 'Partial'
                : item.status ?? 'Saved';

            return (
              <li
                key={item.id}
                className="surface-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover-lift"
              >
                <div className="flex flex-col gap-1.5 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => openHistory(item)}
                    className="text-left group"
                  >
                    <h3 className="text-[15px] font-semibold text-light-text dark:text-dark-text group-hover:underline truncate">
                      {item.prompt}
                    </h3>
                  </button>
                  {item.synthesis?.text && (
                    <p className="text-[13px] text-light-text-soft dark:text-dark-text-soft line-clamp-1">
                      {item.synthesis.text}
                    </p>
                  )}
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-light-muted dark:text-dark-muted tabular-nums">
                    <span>{new Date(item.updatedAt ?? item.createdAt).toLocaleString()}</span>
                    <span aria-hidden="true">·</span>
                    <span>{modelCount} {modelCount === 1 ? 'model' : 'models'}</span>
                    <span aria-hidden="true">·</span>
                    <span>{reviewCount} {reviewCount === 1 ? 'review' : 'reviews'}</span>
                    <span aria-hidden="true">·</span>
                    <span className={synthLabel === 'Synthesized' ? 'text-light-good dark:text-dark-good' : ''}>
                      {synthLabel}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => openHistory(item)}
                    className="btn-secondary !min-h-9 !px-3.5 !text-[13px]"
                  >
                    {t('Open')}
                  </button>
                  <button
                    type="button"
                    onClick={() => exportHistoryItem(item)}
                    aria-label={t('Export conversation as Markdown')}
                    title={t('Export as Markdown')}
                    className="inline-flex items-center justify-center w-9 h-9 rounded-md border border-light-border-subtle dark:border-dark-border-subtle text-light-muted dark:text-dark-muted hover:text-light-text dark:hover:text-dark-text hover:bg-light-surface-raised dark:hover:bg-dark-surface-raised transition-colors"
                  >
                    <span className="material-symbols-outlined text-[17px]" aria-hidden="true">download</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteHistory(item.id)}
                    aria-label={t('Delete conversation')}
                    title={t('Delete conversation')}
                    className="inline-flex items-center justify-center w-9 h-9 rounded-md border border-light-border-subtle dark:border-dark-border-subtle text-light-muted dark:text-dark-muted hover:text-light-danger dark:hover:text-dark-danger hover:border-light-danger/40 dark:hover:border-dark-danger/40 transition-colors"
                  >
                    <span className="material-symbols-outlined text-[17px]" aria-hidden="true">delete</span>
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
