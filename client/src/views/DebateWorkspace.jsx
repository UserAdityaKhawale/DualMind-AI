import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useLocale } from '../i18n.jsx';
import {
  CopyButton,
  PageHeader,
  ProviderDot,
  SafeMarkdown,
  StatusPill,
  UsageMetrics,
} from './SharedUI.jsx';

function ModelChip({ model, selected, hasKey, onToggle, maxReached }) {
  const { t } = useLocale();
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onToggle}
      disabled={!selected && maxReached}
      className={`group flex w-full min-w-0 items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition-[border-color,background-color,transform] duration-150 disabled:opacity-50 disabled:cursor-not-allowed ${
        selected
          ? 'bg-light-surface-raised/80 dark:bg-dark-surface-raised/80 border-light-border dark:border-dark-border text-light-text dark:text-dark-text shadow-sm'
          : 'bg-light-surface/55 dark:bg-dark-surface/55 border-light-border-subtle dark:border-dark-border-subtle text-light-muted dark:text-dark-muted hover:border-light-border dark:hover:border-dark-border hover:bg-light-surface-raised/55 dark:hover:bg-dark-surface-raised/55 hover:text-light-text dark:hover:text-dark-text'
      }`}
    >
      <ProviderDot provider={model.provider} size="md" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13px] font-semibold leading-tight text-light-text dark:text-dark-text">{model.name}</span>
        <span className="mt-1 block truncate font-mono text-[10px] text-light-muted dark:text-dark-muted">{model.id}</span>
      </span>
      <span className={`shrink-0 inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-medium ${hasKey ? 'bg-light-good/10 text-light-good dark:bg-dark-good/10 dark:text-dark-good' : 'bg-light-surface-raised text-light-muted dark:bg-dark-surface dark:text-dark-muted'}`}>
        <span className="material-symbols-outlined text-[13px]" aria-hidden="true">{hasKey ? 'check_circle' : 'key_off'}</span>
        <span>{t(hasKey ? 'Ready' : 'Add key')}</span>
      </span>
      <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border transition-colors ${selected ? 'border-light-text dark:border-dark-text bg-light-text dark:bg-dark-text text-light-surface dark:text-dark-canvas' : 'border-light-border dark:border-dark-border text-transparent group-hover:border-light-muted dark:group-hover:border-dark-muted'}`} aria-hidden="true">
        <span className="material-symbols-outlined text-[15px]">check</span>
      </span>
    </button>
  );
}

function ModelPanel({ model, result, onRetry, onStop, hasKey, isBusy }) {
  const { t } = useLocale();
  const status = result?.status ?? 'queued';
  const isStreaming = status === 'pending';
  const isFailed = status === 'error' || status === 'timeout' || status === 'aborted';

  return (
    <motion.article
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={`surface-card p-5 flex flex-col justify-between gap-4 min-h-[240px] ${
        isStreaming
          ? 'border-light-primary dark:border-dark-primary'
          : isFailed
            ? 'border-light-danger/45 dark:border-dark-danger/45'
            : ''
      }`}
    >
      <div className="flex flex-col gap-3 min-w-0">
        <header className="flex items-start justify-between gap-2 pb-3 border-b border-light-border-subtle dark:border-dark-border-subtle">
          <div className="flex items-center gap-2.5 min-w-0">
            <ProviderDot provider={model.provider} size="md" />
            <div className="flex flex-col min-w-0">
              <h3 className="text-[14px] font-semibold text-light-text dark:text-dark-text truncate">
                {model.name}
              </h3>
              <p className="font-mono text-[11px] text-light-muted dark:text-dark-muted truncate">
                {model.id}
              </p>
            </div>
          </div>
          <StatusPill status={status} error={result?.error} />
        </header>

        <div className="min-h-[110px] text-[14px] leading-relaxed text-light-text-soft dark:text-dark-text-soft break-words">
          {isStreaming && !result?.text && (
            <p className="text-light-muted dark:text-dark-muted flex items-center gap-2">
              <span className="stream-caret" aria-hidden="true" />
              <span>{t('Waiting for the first streamed token…')}</span>
            </p>
          )}
          {isStreaming && result?.text && (
            <div className="whitespace-pre-wrap">
              {result.text}
              <span className="stream-caret ml-0.5" aria-hidden="true" />
            </div>
          )}
          {status === 'queued' && (
            <p className="text-light-muted dark:text-dark-muted text-[13px]">
              {hasKey
                ? 'Independent response will stream here when you compare responses.'
                : t('Add this provider’s API key in Settings to include it in the comparison.')}
            </p>
          )}
          {status === 'success' && <SafeMarkdown content={result.text} />}
          {isFailed && (
            <div className="flex flex-col gap-3">
              {result?.text && <SafeMarkdown content={result.text} />}
              <div className="rounded-lg border border-light-danger/30 dark:border-dark-danger/30 bg-light-danger/5 dark:bg-dark-danger/5 p-3.5 flex flex-col gap-2">
                <div className="flex items-start gap-2 text-light-danger dark:text-dark-danger">
                  <span className="material-symbols-outlined text-[18px] mt-0.5" aria-hidden="true">error</span>
                  <p className="text-[13px] leading-snug">
                    {result?.error?.message ?? 'This model could not complete the request.'}
                  </p>
                </div>
                {onRetry && hasKey && (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={onRetry}
                    className="btn-secondary self-start !min-h-8 !px-3 !text-[12px]"
                  >
                    <span className="material-symbols-outlined text-[14px]" aria-hidden="true">refresh</span>
                    <span>Retry {model.id}</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <footer className="pt-3 border-t border-light-border-subtle dark:border-dark-border-subtle flex flex-wrap items-center justify-between gap-2">
        <UsageMetrics usage={result?.usage} durationMs={result?.durationMs} />
        <div className="flex items-center gap-1.5 ml-auto">
          {isStreaming && onStop && (
            <button
              type="button"
              onClick={onStop}
              className="btn-secondary !min-h-7 !px-2.5 !text-[12px]"
            >
              <span className="material-symbols-outlined text-[14px]" aria-hidden="true">stop_circle</span>
              <span>{t('Stop')}</span>
            </button>
          )}
          {status === 'success' && (
            <>
              <CopyButton text={result.text} />
              {onRetry && hasKey && (
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={onRetry}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[12px] font-medium border border-light-border-subtle dark:border-dark-border-subtle text-light-muted dark:text-dark-muted hover:text-light-text dark:hover:text-dark-text hover:bg-light-surface-raised dark:hover:bg-dark-surface-raised disabled:opacity-40 transition-colors"
                >
                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">refresh</span>
                  <span>Regenerate</span>
                </button>
              )}
            </>
          )}
        </div>
      </footer>
    </motion.article>
  );
}

function ReviewCard({ review, modelsById }) {
  const { t } = useLocale();
  const reviewer = modelsById[review.reviewerModel];
  const target = modelsById[review.targetModel];

  return (
    <motion.article
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={`surface-card p-5 flex flex-col gap-4 ${
        review.status === 'error' || review.status === 'timeout'
          ? 'border-light-danger/40 dark:border-dark-danger/40'
          : ''
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-light-border-subtle dark:border-dark-border-subtle">
        <div className="flex items-center gap-2 font-mono text-[12px] text-light-text dark:text-dark-text min-w-0">
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-light-surface-raised dark:bg-dark-surface-raised border border-light-border-subtle dark:border-dark-border-subtle">
            <ProviderDot provider={reviewer?.provider} />
            <span className="truncate">{review.reviewerModel}</span>
          </span>
          <span className="text-light-quiet dark:text-dark-quiet" aria-hidden="true">→</span>
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-light-surface-raised dark:bg-dark-surface-raised border border-light-border-subtle dark:border-dark-border-subtle">
            <ProviderDot provider={target?.provider} />
            <span className="truncate">{review.targetModel}</span>
          </span>
        </div>
        <StatusPill status={review.status} kind="review" error={review.error} />
      </div>

      {review.review ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              ['Strengths', review.review.strengths, 'text-light-good dark:text-dark-good'],
              ['Missing information', review.review.missingInformation, 'text-light-warn dark:text-dark-warn'],
              ['Potential concerns', review.review.potentialConcerns, 'text-light-danger dark:text-dark-danger'],
              ['Corrections', review.review.corrections, 'text-light-text dark:text-dark-text'],
            ].map(([label, values, labelColor]) =>
              values?.length ? (
                <div key={label} className="flex flex-col gap-1.5">
                  <h4 className={`font-mono text-[11px] uppercase tracking-wider font-medium ${labelColor}`}>
                    {label}
                  </h4>
                  <ul className="list-disc pl-4 space-y-1 text-[13px] text-light-text-soft dark:text-dark-text-soft leading-relaxed">
                    {values.map((entry, idx) => <li key={idx}>{entry}</li>)}
                  </ul>
                </div>
              ) : null,
            )}
          </div>
          <div className="pt-3 border-t border-light-border-subtle dark:border-dark-border-subtle flex flex-wrap items-center justify-between gap-2">
            <p className="text-[13px] text-light-text-soft dark:text-dark-text-soft">
              <strong className="font-semibold text-light-text dark:text-dark-text">Overall:</strong>{' '}
              {review.review.assessment}
              {review.review.confidence && (
                <span className="ml-2 font-mono text-[11px] text-light-muted dark:text-dark-muted">
                  (Confidence: {review.review.confidence})
                </span>
              )}
            </p>
            <UsageMetrics usage={review.usage} durationMs={review.durationMs} />
          </div>
        </>
      ) : review.error ? (
        <p className="text-[13px] text-light-danger dark:text-dark-danger">{review.error.message}</p>
      ) : (
        <p className="text-[13px] text-light-muted dark:text-dark-muted">
          {review.status === 'pending' ? t('Evaluating peer response…') : t('Review queued.')}
        </p>
      )}
    </motion.article>
  );
}

export default function DebateWorkspace({
  run,
  prompt,
  setPrompt,
  stage,
  notice,
  models,
  selected,
  maxModels,
  toggleModel,
  keys,
  modelsById,
  modelsError,
  isBusy,
  synthesizer,
  setSynthesizer,
  concurrency,
  setConcurrency,
  maxParallelRequests,
  workspaceTab,
  setWorkspaceTab,
  onRunDebate,
  onStop,
  onRetryModel,
  onRetryReviews,
  onRetrySynthesis,
  onExportAnswer,
}) {
  const { t } = useLocale();
  const [showAdvanced, setShowAdvanced] = useState(false);

  const selectedModels = selected.map((id) => modelsById[id]).filter(Boolean);
  const completedReviews = run?.reviews?.filter((r) => r.status === 'success').length ?? 0;
  const totalReviews = run?.reviews?.length ?? 0;
  const failedReviewsCount = run?.reviews?.filter((r) => ['error', 'timeout'].includes(r.status)).length ?? 0;

  const tabs = [
    { id: 'compare', label: t('Answers'), icon: 'view_column', count: selectedModels.length },
    { id: 'review', label: t('Peer review'), icon: 'rate_review', count: totalReviews },
    { id: 'synthesis', label: t('Synthesis'), icon: 'summarize', ready: run?.synthesis?.status === 'success' },
  ];

  return (
    <main className="flex-1 p-4 sm:p-6 lg:p-8 flex flex-col gap-6 min-w-0 max-w-[1280px] w-full mx-auto">
      <PageHeader
        eyebrow={t(stage || 'Multi-model comparison')}
        title={t('AI Comparison Workspace')}
        description={t('Submit one prompt to run independent SSE streams, N×(N−1) peer reviews, and final synthesis.')}
        badge={
          isBusy ? (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-light-border dark:border-dark-border bg-light-surface-raised dark:bg-dark-surface-raised font-mono text-[11px] text-light-text dark:text-dark-text">
              <span className="w-1.5 h-1.5 rounded-full bg-light-good dark:bg-dark-good animate-[pulse-soft_1s_ease-in-out_infinite]" aria-hidden="true" />
              {t('Streaming Active')}
            </span>
          ) : null
        }
        actions={
          <div aria-label="Comparison stages" className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface-muted/80 dark:bg-dark-surface-muted/80 shadow-sm">
            {tabs.map((tab) => {
              const active = workspaceTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setWorkspaceTab(tab.id)}
                  aria-current={active ? 'step' : undefined}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-[12px] font-medium transition-colors ${
                    active
                      ? 'bg-light-surface dark:bg-dark-surface text-light-text dark:text-dark-text border border-light-border-subtle dark:border-dark-border-subtle shadow-sm'
                      : 'text-light-muted dark:text-dark-muted hover:text-light-text dark:hover:text-dark-text border border-transparent'
                  }`}
                >
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">{tab.icon}</span>
                  {tab.label}
                  {typeof tab.count === 'number' && tab.count > 0 && (
                    <span className="ml-1.5 font-mono text-[11px] opacity-70 tabular-nums">{tab.count}</span>
                  )}
                  {tab.ready && (
                    <span className="ml-1.5 inline-block w-1.5 h-1.5 rounded-full bg-light-good dark:bg-dark-good align-middle" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>
        }
      />

      {notice && (
        <div
          role="status"
          className="surface-subtle px-4 py-2.5 flex items-center gap-2 text-[13px] text-light-text-soft dark:text-dark-text-soft"
        >
          <span className="material-symbols-outlined text-[16px] text-light-warn dark:text-dark-warn" aria-hidden="true">
            info
          </span>
          <span>{notice}</span>
        </div>
      )}

      {modelsError && (
        <p className="text-[13px] text-light-warn dark:text-dark-warn" role="alert">
          {modelsError}
        </p>
      )}

      {/* Prompt Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onRunDebate();
        }}
        className="surface-card-strong overflow-hidden"
      >
        <div className="flex items-center justify-between gap-4 px-5 py-4 sm:px-6 border-b border-light-border-subtle dark:border-dark-border-subtle bg-light-surface-raised/35 dark:bg-dark-surface-raised/25">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-lg border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface dark:bg-dark-surface text-light-text-soft dark:text-dark-text-soft">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">edit_note</span>
            </span>
            <div>
              <h2 className="text-[14px] font-semibold text-light-text dark:text-dark-text">Start a comparison</h2>
              <p className="text-[11px] text-light-muted dark:text-dark-muted">One prompt, independent answers, then peer review.</p>
            </div>
          </div>
          <span className="hidden sm:inline-flex rounded-full border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface dark:bg-dark-surface px-2.5 py-1 font-mono text-[10px] text-light-muted dark:text-dark-muted tabular-nums">
            {prompt.length.toLocaleString()} / 12,000
          </span>
        </div>

        <div className="p-4 sm:p-6 flex flex-col gap-5">
          <label htmlFor="compare-prompt" className="group relative block rounded-xl border border-light-border dark:border-dark-border bg-light-surface-muted/70 dark:bg-dark-surface-muted/75 p-1.5 transition-colors focus-within:border-light-primary dark:focus-within:border-dark-primary focus-within:ring-2 focus-within:ring-light-primary/15 dark:focus-within:ring-dark-primary/15">
            <textarea
              id="compare-prompt"
              rows={4}
              maxLength={12000}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={t('What would you like the models to reason through? Add context, constraints, and the outcome you need…')}
              className="block w-full resize-y min-h-[132px] rounded-lg border-0 bg-transparent px-3.5 py-3 text-[15px] leading-7 text-light-text dark:text-dark-text placeholder:text-light-quiet dark:placeholder:text-dark-quiet focus:outline-none focus:ring-0"
            />
            <span className="flex items-center justify-between gap-3 px-3.5 pb-2 pt-1 text-[11px] text-light-muted dark:text-dark-muted">
              <span className="inline-flex items-center gap-1.5"><span className="material-symbols-outlined text-[14px]" aria-hidden="true">keyboard</span>Shift + Enter for a new line</span>
              <span className="sm:hidden font-mono tabular-nums">{prompt.length.toLocaleString()} / 12,000</span>
            </span>
          </label>

          <section aria-label="Choose models" className="flex flex-col gap-3">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-[13px] font-semibold text-light-text dark:text-dark-text">{t('Choose models')}</h3>
                  <span className="rounded-full bg-light-surface-raised dark:bg-dark-surface-raised px-2 py-0.5 font-mono text-[10px] text-light-muted dark:text-dark-muted tabular-nums">{selected.length} / {maxModels}</span>
                </div>
                <p className="mt-1 text-[11px] text-light-muted dark:text-dark-muted">{t('Select up to')} {maxModels}. {t('A provider key is needed to run a model.')}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowAdvanced((v) => !v)}
                aria-expanded={showAdvanced}
                className="btn-ghost !min-h-8 !px-2.5 !text-[12px]"
              >
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">tune</span>
                <span>{t(showAdvanced ? 'Hide options' : 'Advanced options')}</span>
                <span className={`material-symbols-outlined text-[15px] transition-transform ${showAdvanced ? 'rotate-180' : ''}`} aria-hidden="true">expand_more</span>
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5">
              {models.map((model) => (
                <ModelChip
                  key={model.id}
                  model={model}
                  selected={selected.includes(model.id)}
                  hasKey={Boolean(keys[model.provider]?.trim())}
                  onToggle={() => toggleModel(model.id)}
                  maxReached={selected.length >= maxModels && !selected.includes(model.id)}
                />
              ))}
            </div>
          </section>

          {isBusy && (
            <div className="flex items-center gap-2 rounded-lg border border-light-border dark:border-dark-border bg-light-surface-raised/50 dark:bg-dark-surface-raised/50 px-3 py-2 text-[12px] text-light-text-soft dark:text-dark-text-soft" role="status">
              <span className="w-1.5 h-1.5 rounded-full bg-light-good dark:bg-dark-good animate-pulse" aria-hidden="true" />
              {stage || 'Running comparison'}
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-light-border-subtle dark:border-dark-border-subtle pt-4">
            <div className="min-w-0">
              <p className="font-mono text-[11px] text-light-text-soft dark:text-dark-text-soft tabular-nums">
                <span className="text-light-muted dark:text-dark-muted">Estimated calls</span> · {selected.length} answers + {selected.length > 1 ? selected.length * (selected.length - 1) : 0} reviews + {selected.length > 1 ? 1 : 0} synthesis
              </p>
              <p className="mt-1 text-[10px] text-light-muted dark:text-dark-muted">Provider usage may incur charges; exact prices are not estimated.</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
            {isBusy && (
              <button type="button" onClick={onStop} className="btn-danger">
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">stop_circle</span>
                <span>Stop</span>
              </button>
            )}
            {run && failedReviewsCount > 0 && !isBusy && (
              <button type="button" onClick={onRetryReviews} className="btn-secondary">
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">refresh</span>
                <span>Retry Reviews ({failedReviewsCount})</span>
              </button>
            )}
            <button
              type="submit"
              disabled={isBusy || !prompt.trim() || !selected.length}
              className="btn-primary"
            >
              <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
                {isBusy ? 'progress_activity' : 'compare_arrows'}
              </span>
              <span>{isBusy ? `${stage || 'Running'}…` : 'Compare Responses'}</span>
            </button>
          </div>
          </div>
        </div>

        {showAdvanced && (
          <div className="mx-4 sm:mx-6 mb-5 rounded-xl border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface-muted/45 dark:bg-dark-surface-muted/45 p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-[12px] font-medium text-light-muted dark:text-dark-muted">
                Synthesis Model
              </span>
              <select
                value={synthesizer}
                onChange={(e) => setSynthesizer(e.target.value)}
                className="input-field font-mono text-[12px]"
              >
                <option value="auto">Automatic fallback</option>
                {selectedModels.map((m) => (
                  <option key={m.id} value={m.id}>{m.name} ({m.id})</option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-[12px] font-medium text-light-muted dark:text-dark-muted">
                Parallel Requests
              </span>
              <select
                value={concurrency}
                onChange={(e) => setConcurrency(Number(e.target.value))}
                className="input-field font-mono text-[12px]"
              >
                {Array.from({ length: maxParallelRequests }, (_, i) => i + 1).map((count) => (
                  <option key={count} value={count}>{count} concurrent</option>
                ))}
              </select>
            </label>
          </div>
        )}
      </form>

      {/* Missing-key helper bar */}
      {selectedModels.some((m) => !keys[m.provider]?.trim()) && (
        <div className="surface-subtle px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-[13px]">
          <span className="text-light-text-soft dark:text-dark-text-soft">
            Add API keys in Settings to run live requests for your selected providers. Keys stay strictly in tab memory.
          </span>
          <a href="/settings" className="btn-secondary !min-h-8 !px-3 !text-[12px]">
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">key</span>
            <span>Configure Keys</span>
          </a>
        </div>
      )}

      {/* Stage 1: Parallel Answers */}
      {workspaceTab === 'compare' && (
        <section aria-label="Independent Model Responses" className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3 px-1">
            <div>
              <h2 className="text-[15px] font-semibold text-light-text dark:text-dark-text">Independent answers</h2>
              <p className="mt-0.5 text-[12px] text-light-muted dark:text-dark-muted">Each selected model receives the same prompt.</p>
            </div>
            <span className="inline-flex items-center gap-2 rounded-full border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface/70 dark:bg-dark-surface/70 px-3 py-1.5 font-mono text-[10px] text-light-muted dark:text-dark-muted tabular-nums">
              <span className="w-1.5 h-1.5 rounded-full bg-light-primary dark:bg-dark-primary" aria-hidden="true" />{selectedModels.length} {selectedModels.length === 1 ? 'model' : 'models'}
            </span>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
            {selectedModels.map((model) => (
              <ModelPanel
                key={model.id}
                model={model}
                result={run?.results?.find((r) => r.modelId === model.id)}
                hasKey={Boolean(keys[model.provider]?.trim())}
                isBusy={isBusy}
                onRetry={() => onRetryModel(model.id)}
                onStop={onStop}
              />
            ))}
            {!selectedModels.length && (
              <div className="col-span-full surface-card p-10 text-center">
                <p className="text-[14px] text-light-muted dark:text-dark-muted">
                  Select at least one model above to start comparing responses.
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Stage 2: Directed Cross-Review */}
      {workspaceTab === 'review' && (
        <section aria-label="Directed Cross-Review" className="flex flex-col gap-4">
          <div className="surface-subtle flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-lg border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface dark:bg-dark-surface text-light-text-soft dark:text-dark-text-soft"><span className="material-symbols-outlined text-[18px]" aria-hidden="true">rate_review</span></span>
              <div>
              <h2 className="text-[15px] font-semibold text-light-text dark:text-dark-text">
                {t('Directed Cross-Review')}
              </h2>
              <p className="text-[11px] text-light-muted dark:text-dark-muted">{t('Models check one another’s answers for gaps and corrections.')}</p>
              </div>
              {totalReviews > 0 && (
                <span className="px-2.5 py-0.5 rounded-full border border-light-border dark:border-dark-border bg-light-surface-raised dark:bg-dark-surface-raised font-mono text-[11px] text-light-text-soft dark:text-dark-text-soft tabular-nums">
                  {completedReviews} of {totalReviews} Reviews Ready
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {failedReviewsCount > 0 && !isBusy && (
                <button type="button" onClick={onRetryReviews} className="btn-secondary !min-h-9 !text-[13px]">
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">refresh</span>
                  <span>{t('Retry Failed Reviews')}</span>
                </button>
              )}
              {run?.synthesis && (
                <button
                  type="button"
                  onClick={() => setWorkspaceTab('synthesis')}
                  className="btn-primary !min-h-9 !text-[13px]"
                >
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">auto_awesome</span>
                  <span>{t('Proceed to Synthesis')}</span>
                </button>
              )}
            </div>
          </div>

          {!run?.reviews?.length ? (
            <div className="surface-card p-10 text-center flex flex-col items-center gap-2">
              <span className="material-symbols-outlined text-[28px] text-light-quiet dark:text-dark-quiet" aria-hidden="true">
                rate_review
              </span>
              <p className="text-[14px] font-medium text-light-text dark:text-dark-text">{t('No peer reviews yet')}</p>
              <p className="text-[13px] text-light-muted dark:text-dark-muted max-w-md">
                Run a comparison with 2 or more models to execute N×(N−1) directed peer reviews. Self-review is strictly excluded on the server.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {run.reviews.map((review, idx) => (
                <ReviewCard
                  key={`${review.reviewerModel}-${review.targetModel}-${idx}`}
                  review={review}
                  modelsById={modelsById}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Stage 3: Final Synthesis */}
      {workspaceTab === 'synthesis' && (
        <section aria-label="Final Synthesis" className="flex flex-col gap-4">
          <div className="surface-subtle flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-lg border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface dark:bg-dark-surface text-light-text-soft dark:text-dark-text-soft"><span className="material-symbols-outlined text-[18px]" aria-hidden="true">summarize</span></span>
              <div><h2 className="text-[15px] font-semibold text-light-text dark:text-dark-text">{t('Final synthesis')}</h2><p className="text-[11px] text-light-muted dark:text-dark-muted">{t('A consolidated answer with disagreements and caveats in view.')}</p></div>
              {run?.synthesis && (
                <StatusPill status={run.synthesis.status} kind="synthesis" error={run.synthesis.error} />
              )}
            </div>
            {run?.synthesis && (
              <div className="flex flex-wrap items-center gap-2">
                {run.synthesis.status === 'success' && (
                  <CopyButton text={run.synthesis.text} label="Copy Response" className="!min-h-9 !px-3.5 !text-[13px]" />
                )}
                <button type="button" onClick={onExportAnswer} className="btn-secondary !min-h-9 !text-[13px]">
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">download</span>
                  <span>Export as Markdown</span>
                </button>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={onRetrySynthesis}
                  className="btn-primary !min-h-9 !text-[13px]"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">refresh</span>
                  <span>{t('Regenerate Synthesis')}</span>
                </button>
              </div>
            )}
          </div>

          {!run?.synthesis ? (
            <div className="surface-card p-10 text-center flex flex-col items-center gap-2">
              <span className="material-symbols-outlined text-[28px] text-light-quiet dark:text-dark-quiet" aria-hidden="true">
                auto_awesome
              </span>
              <p className="text-[14px] font-medium text-light-text dark:text-dark-text">{t('No synthesis available yet')}</p>
              <p className="text-[13px] text-light-muted dark:text-dark-muted max-w-md">
                Once independent answers and available peer reviews finish, the synthesis combines strengths, corrections, and unresolved disagreements here.
              </p>
            </div>
          ) : (
            <div className="surface-card-strong p-6 flex flex-col gap-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-light-border-subtle dark:border-dark-border-subtle font-mono text-[11px] text-light-muted dark:text-dark-muted">
                <span>
                  {run.synthesis.modelId
                    ? `Synthesized by ${modelsById[run.synthesis.modelId]?.name ?? run.synthesis.modelId} · ${run.synthesis.selectionReason ?? ''}`
                    : 'Synthesis status'}
                </span>
                <UsageMetrics usage={run.synthesis.usage ?? run.usage} durationMs={run.synthesis.durationMs} />
              </div>

              {run.synthesis.status === 'success' ? (
                <>
                  <SafeMarkdown content={run.synthesis.text} />
                  {run.synthesis.reviewCoverage &&
                    run.synthesis.reviewCoverage.completed < run.synthesis.reviewCoverage.total && (
                      <div className="surface-subtle p-3.5 text-[13px] text-light-warn dark:text-dark-warn flex items-start gap-2">
                        <span className="material-symbols-outlined text-[18px] mt-0.5" aria-hidden="true">warning</span>
                        <span>
                          Partial review coverage: {run.synthesis.reviewCoverage.completed} of {run.synthesis.reviewCoverage.total} peer reviews completed before synthesis.
                        </span>
                      </div>
                    )}
                </>
              ) : (
                <div className="rounded-lg border border-light-danger/35 dark:border-dark-danger/35 bg-light-danger/5 dark:bg-dark-danger/5 p-4 flex flex-col gap-2">
                  <p className="text-[14px] text-light-danger dark:text-dark-danger">
                    {run.synthesis.error?.message ?? 'Synthesis could not be generated.'}
                  </p>
                  {run.synthesis.attempts?.map((attempt) => (
                    <p key={attempt.modelId} className="font-mono text-[12px] text-light-muted dark:text-dark-muted">
                      {modelsById[attempt.modelId]?.name ?? attempt.modelId}: {attempt.error?.message}
                    </p>
                  ))}
                </div>
              )}

              <p className="pt-3 border-t border-light-border-subtle dark:border-dark-border-subtle text-[12px] text-light-muted dark:text-dark-muted">
                Model agreement and peer review do not prove factual correctness. Verify critical claims independently.
              </p>
            </div>
          )}
        </section>
      )}
    </main>
  );
}
