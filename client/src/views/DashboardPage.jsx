import React from 'react';
import { motion } from 'motion/react';
import { AnimatedCounter, PageHeader, ProviderDot } from './SharedUI.jsx';
import { useLocale } from '../i18n.jsx';

export default function DashboardPage({
  prompt,
  setPrompt,
  models,
  selected,
  maxModels,
  toggleModel,
  keys,
  history,
  configuredCount,
  openHistory,
  modelsById,
  onStartComparison,
}) {
  const { t } = useLocale();
  const n = selected.length;
  const reviewCount = n > 1 ? n * (n - 1) : 0;
  const synthesisCount = n > 1 ? 1 : 0;

  return (
    <main className="flex-1 p-4 sm:p-6 lg:p-8 flex flex-col gap-6 min-w-0 max-w-[1200px] w-full mx-auto">
      <PageHeader
        eyebrow={t('Overview')}
        title={t('Workspace Overview')}
        description={t('Submit a prompt to compare independent model reasoning, peer critiques, and synthesis.')}
        badge={
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface dark:bg-dark-surface font-mono text-[11px] text-light-muted dark:text-dark-muted">
            <span className="w-1.5 h-1.5 rounded-full bg-light-good dark:bg-dark-good" aria-hidden="true" />
            {t('IndexedDB Local Ready')}
          </span>
        }
        actions={
          <a href="/debate" className="btn-secondary">
            <span>{t('Open Workspace')}</span>
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_forward</span>
          </a>
        }
      />

      {/* Quick Prompt Launcher */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="surface-card-strong overflow-hidden"
      >
        <div className="flex items-center justify-between gap-4 px-5 py-4 sm:px-6 border-b border-light-border-subtle dark:border-dark-border-subtle bg-light-surface-raised/35 dark:bg-dark-surface-raised/25">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-lg border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface dark:bg-dark-surface text-light-text-soft dark:text-dark-text-soft">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">edit_note</span>
            </span>
            <div>
              <h2 className="text-[14px] font-semibold text-light-text dark:text-dark-text">{t('Ask Multiple Minds')}</h2>
              <p className="text-[11px] text-light-muted dark:text-dark-muted">Compare independent answers and peer review.</p>
            </div>
          </div>
          <span className="hidden sm:inline-flex rounded-full border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface dark:bg-dark-surface px-2.5 py-1 font-mono text-[10px] text-light-muted dark:text-dark-muted tabular-nums">{prompt.length.toLocaleString()} / 12,000</span>
        </div>

        <div className="p-4 sm:p-6 flex flex-col gap-5">
          <label htmlFor="dashboard-prompt" className="group block rounded-xl border border-light-border dark:border-dark-border bg-light-surface-muted/70 dark:bg-dark-surface-muted/75 p-1.5 transition-colors focus-within:border-light-primary dark:focus-within:border-dark-primary focus-within:ring-2 focus-within:ring-light-primary/15 dark:focus-within:ring-dark-primary/15">
            <textarea
              id="dashboard-prompt"
              rows={4}
              value={prompt}
              maxLength={12000}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="What should the models help you think through? Add the context and constraints that matter…"
              className="block w-full resize-y min-h-[132px] rounded-lg border-0 bg-transparent px-3.5 py-3 text-[15px] leading-7 text-light-text dark:text-dark-text placeholder:text-light-quiet dark:placeholder:text-dark-quiet focus:outline-none focus:ring-0"
            />
            <span className="flex items-center justify-between gap-3 px-3.5 pb-2 pt-1 text-[11px] text-light-muted dark:text-dark-muted">
              <span className="inline-flex items-center gap-1.5"><span className="material-symbols-outlined text-[14px]" aria-hidden="true">keyboard</span>Clear context helps each model respond well</span>
              <span className="sm:hidden font-mono tabular-nums">{prompt.length.toLocaleString()} / 12,000</span>
            </span>
          </label>

        <div className="flex flex-col gap-2.5">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <div className="flex items-center gap-2"><h3 className="text-[13px] font-semibold text-light-text dark:text-dark-text">Choose models</h3><span className="rounded-full bg-light-surface-raised dark:bg-dark-surface-raised px-2 py-0.5 font-mono text-[10px] text-light-muted dark:text-dark-muted tabular-nums">{selected.length} / {maxModels}</span></div>
              <p className="mt-1 text-[11px] text-light-muted dark:text-dark-muted">Models without a configured key can be selected and added in Settings.</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
            {models.map((model) => {
              const isSelected = selected.includes(model.id);
              const hasKey = Boolean(keys[model.provider]?.trim());
              const disabled = !isSelected && selected.length >= maxModels;
              return (
                <button
                  key={model.id}
                  type="button"
                  aria-pressed={isSelected}
                  disabled={disabled}
                  onClick={() => toggleModel(model.id)}
                  className={`p-3.5 rounded-xl border text-left flex items-center justify-between gap-3 transition-[border-color,background-color] duration-150 disabled:opacity-45 disabled:cursor-not-allowed ${
                    isSelected
                      ? 'border-light-border dark:border-dark-border bg-light-surface-raised/80 dark:bg-dark-surface-raised/80 shadow-sm'
                      : 'border-light-border-subtle dark:border-dark-border-subtle bg-light-surface/55 dark:bg-dark-surface/55 hover:border-light-border dark:hover:border-dark-border hover:bg-light-surface-raised/55 dark:hover:bg-dark-surface-raised/55'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ProviderDot provider={model.provider} size="md" />
                    <div className="flex flex-col min-w-0">
                      <span className="text-[13px] font-semibold text-light-text dark:text-dark-text truncate">
                        {model.name}
                      </span>
                      <span className="font-mono text-[10px] text-light-muted dark:text-dark-muted truncate">
                        {model.id} · {hasKey ? 'Key ready' : 'Key required'}
                      </span>
                    </div>
                  </div>
                  <span
                    className={`material-symbols-outlined text-[18px] shrink-0 ${
                      isSelected ? 'text-light-text dark:text-dark-text' : 'text-light-quiet dark:text-dark-quiet'
                    }`}
                    aria-hidden="true"
                  >
                    {isSelected ? 'check_circle' : 'radio_button_unchecked'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-4 border-t border-light-border-subtle dark:border-dark-border-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="font-mono text-[11px] text-light-text-soft dark:text-dark-text-soft tabular-nums">Estimated calls · {n} {n === 1 ? 'answer' : 'answers'} + {reviewCount} {reviewCount === 1 ? 'review' : 'reviews'} + {synthesisCount} synthesis</p>
            <p className="mt-1 text-[10px] text-light-muted dark:text-dark-muted">Provider usage may incur charges; exact prices are not estimated.</p>
          </div>
          <button type="button" onClick={onStartComparison} disabled={!prompt.trim() || !selected.length} className="btn-primary">
            <span className="material-symbols-outlined text-[17px]" aria-hidden="true">play_arrow</span>
            <span>{t('Compare Responses')}</span>
          </button>
        </div>
        </div>
      </motion.section>

      {/* Stats */}
      <section aria-label="Workspace metrics" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Saved debates', value: history.length, desc: 'Stored locally in IndexedDB', icon: 'history' },
          { label: 'Configured providers', value: configuredCount, desc: 'Active keys in tab memory', icon: 'key' },
          { label: 'Selected models', value: selected.length, desc: 'Ready for the next run', icon: 'hub' },
        ].map((stat) => (
          <div key={stat.label} className="surface-card p-5 flex flex-col gap-1.5 hover-lift">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-medium text-light-muted dark:text-dark-muted">{t(stat.label)}</span>
              <span className="material-symbols-outlined text-[16px] text-light-quiet dark:text-dark-quiet" aria-hidden="true">
                {stat.icon}
              </span>
            </div>
            <span className="font-display text-3xl font-bold text-light-text dark:text-dark-text">
              <AnimatedCounter value={stat.value} />
            </span>
            <span className="text-[12px] text-light-muted dark:text-dark-muted">{t(stat.desc)}</span>
          </div>
        ))}
      </section>

      {/* Recent Comparisons */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[15px] font-semibold text-light-text dark:text-dark-text">{t('Recent Comparisons')}</h2>
          <a href="/history" className="text-[13px] font-medium text-light-text-soft dark:text-dark-text-soft hover:text-light-text dark:hover:text-dark-text transition-colors">
            {t('View all history →')}
          </a>
        </div>

        {history.length === 0 ? (
          <div className="surface-card p-10 text-center flex flex-col items-center gap-3">
            <span className="material-symbols-outlined text-[28px] text-light-quiet dark:text-dark-quiet" aria-hidden="true">
              forum
            </span>
            <p className="text-[14px] font-medium text-light-text dark:text-dark-text">No saved debates yet</p>
            <p className="text-[13px] text-light-muted dark:text-dark-muted max-w-sm">
              Run your first comparison above or open the workspace to compare independent model responses side by side.
            </p>
            <a href="/debate" className="btn-secondary mt-1">Open Workspace</a>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {history.slice(0, 6).map((item) => {
              const modelCount = item.selectedModels?.length ?? 0;
              const revCount = item.reviews?.length ?? 0;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openHistory(item)}
                  className="surface-card p-5 text-left flex flex-col justify-between gap-4 hover-lift hover:border-light-border dark:hover:border-dark-border"
                >
                  <div className="flex flex-col gap-2">
                    <h3 className="text-[14px] font-semibold text-light-text dark:text-dark-text line-clamp-2 leading-snug">
                      {item.prompt}
                    </h3>
                    <p className="text-[12px] text-light-muted dark:text-dark-muted line-clamp-2 leading-relaxed">
                      {item.synthesis?.text
                        ? item.synthesis.text.slice(0, 120)
                        : (item.selectedModels ?? []).map((id) => modelsById[id]?.name ?? id).join(' · ')}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-light-border-subtle dark:border-dark-border-subtle flex items-center justify-between gap-2 font-mono text-[11px] text-light-muted dark:text-dark-muted tabular-nums">
                    <span>{modelCount} models · {revCount} reviews</span>
                    <span>{new Date(item.updatedAt ?? item.createdAt).toLocaleDateString()}</span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
