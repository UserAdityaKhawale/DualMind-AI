import React, { useState } from 'react';
import { PROVIDERS } from '../constants.js';
import KeyReveal from '../components/KeyReveal.jsx';
import { PageHeader, ProviderDot } from './SharedUI.jsx';
import ThemeModeToggle from '../ThemeModeToggle.jsx';
import { LANGUAGES, useLocale } from '../i18n.jsx';

export default function SettingsPage({
  keys,
  setKeys,
  keyTests,
  setKeyTests,
  testProvider,
  toggleTheme,
  theme,
  colorTheme = 'monochrome',
  onCycleColorTheme,
  models,
  synthesizer,
  setSynthesizer,
  concurrency,
  setConcurrency,
  maxParallelRequests,
  onPurgeHistory,
  historyCount,
}) {
  const { locale, setLocale, t } = useLocale();
  const isDark = theme === 'dark';
  const [editing, setEditing] = useState({});
  const [revealMode, setRevealMode] = useState('hold');

  return (
    <main className="flex-1 p-4 sm:p-6 lg:p-8 flex flex-col gap-6 min-w-0 max-w-[1000px] w-full mx-auto">
      <PageHeader
        eyebrow={t('Configuration')}
        title={t('Settings & Provider Keys')}
        description={t('Configure Bring Your Own Key (BYOK) credentials, model defaults, theme polarity, and local IndexedDB privacy controls.')}
      />

      <section className="surface-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4" aria-labelledby="language-setting-title">
        <div className="flex flex-col gap-1">
          <h2 id="language-setting-title" className="text-[15px] font-semibold text-light-text dark:text-dark-text">{t('Language')}</h2>
          <p id="language-setting-description" className="text-[13px] text-light-muted dark:text-dark-muted">{t('Choose the language used across DualMind AI. Your choice is saved in this browser.')}</p>
          <p className="text-[12px] text-light-quiet dark:text-dark-quiet">{t('Your language preference is stored locally and is not sent with provider requests.')}</p>
        </div>
        <select id="language-setting" value={locale} onChange={(event) => setLocale(event.target.value)} className="input-field sm:min-w-56" aria-describedby="language-setting-description">
          {LANGUAGES.map((language) => <option key={language.id} value={language.id}>{language.nativeName}</option>)}
        </select>
      </section>

      {/* In-Memory Policy Banner */}
      <div className="surface-subtle p-4 flex items-start gap-3">
        <span className="material-symbols-outlined text-[20px] text-light-text dark:text-dark-text mt-0.5" aria-hidden="true">
          verified_user
        </span>
        <div className="flex flex-col gap-1">
          <strong className="text-[13px] font-semibold text-light-text dark:text-dark-text">
            {t('In-Memory Key Policy')}
          </strong>
          <p className="text-[13px] text-light-text-soft dark:text-dark-text-soft leading-relaxed">
            {t('API keys are stored exclusively in this browser tab’s JavaScript memory. They are never saved to IndexedDB, localStorage, or server configuration, and are cleared when you reload or close the tab.')}
          </p>
        </div>
      </div>

      {/* API Keys Card */}
      <section className="surface-card-strong p-5 sm:p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <h2 className="text-[16px] font-semibold text-light-text dark:text-dark-text">
              {t('AI Provider API Keys')}
            </h2>
            <p className="text-[12px] text-light-muted dark:text-dark-muted">
              {revealMode === 'hold'
                ? t('Hold the eye button (or press Enter/Space) to peek. Auto-hides on release, Escape, or tab blur.')
                : t('Click the eye button for a 5-second timed reveal. Auto-hides on Escape or tab blur.')}
            </p>
          </div>

          <div
            role="group"
            aria-label="Key reveal behavior"
            className="inline-flex items-center p-0.5 rounded-lg border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface-muted dark:bg-dark-surface-muted shrink-0"
          >
            {[
              { id: 'hold', label: t('Hold to reveal') },
              { id: 'toggle', label: t('5s timed') },
            ].map((option) => (
              <button
                key={option.id}
                type="button"
                aria-pressed={revealMode === option.id}
                onClick={() => setRevealMode(option.id)}
                className={`px-2.5 py-1 rounded-md font-mono text-[11px] transition-colors ${
                  revealMode === option.id
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-medium'
                    : 'text-light-muted dark:text-dark-muted hover:text-light-text dark:hover:text-dark-text'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-5">
          {PROVIDERS.map((provider) => {
            const value = keys[provider.id] ?? '';
            const hasKey = Boolean(value.trim());
            const isEditing = !hasKey || Boolean(editing[provider.id]);
            const testStatus = keyTests[provider.id];
            const modelForProvider = models.find((m) => m.provider === provider.id);

            return (
              <div
                key={provider.id}
                className="flex flex-col gap-2.5 pb-5 border-b border-light-border-subtle dark:border-dark-border-subtle last:border-b-0 last:pb-0"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor={`key-${provider.id}`}
                    className="flex items-center gap-2 text-[14px] font-medium text-light-text dark:text-dark-text"
                  >
                    <ProviderDot provider={provider.id} size="md" />
                    <span>{provider.name}</span>
                    {modelForProvider && (
                      <span className="font-mono text-[12px] font-normal text-light-muted dark:text-dark-muted">
                        · {modelForProvider.id}
                      </span>
                    )}
                  </label>
                  <span
                    className={`font-mono text-[11px] ${
                      testStatus?.status === 'connected'
                        ? 'text-light-good dark:text-dark-good'
                        : testStatus?.status === 'failed'
                          ? 'text-light-danger dark:text-dark-danger'
                          : hasKey
                            ? 'text-light-text-soft dark:text-dark-text-soft'
                            : 'text-light-quiet dark:text-dark-quiet'
                    }`}
                  >
                    {testStatus?.status === 'connected'
                      ? t('Verified in tab')
                      : testStatus?.status === 'pending'
                        ? t('Testing…')
                        : testStatus?.status === 'failed'
                          ? t('Test failed')
                          : hasKey
                            ? t('Entered in tab')
                            : t('Not configured')}
                  </span>
                </div>

                {isEditing ? (
                  <div className="flex flex-col sm:flex-row gap-2">
                    <div className="relative flex-1">
                      <input
                        id={`key-${provider.id}`}
                        type="password"
                        autoComplete="off"
                        spellCheck="false"
                        value={value}
                        onChange={(e) => {
                          setKeys((curr) => ({ ...curr, [provider.id]: e.target.value }));
                          setKeyTests((curr) => ({ ...curr, [provider.id]: null }));
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && value.trim()) {
                            e.preventDefault();
                            setEditing((curr) => ({ ...curr, [provider.id]: false }));
                          }
                        }}
                        placeholder={t(`Paste ${provider.name} API key`)}
                        className="input-field font-mono"
                      />
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={!hasKey}
                        onClick={() => setEditing((curr) => ({ ...curr, [provider.id]: false }))}
                        className="btn-primary !min-h-[42px]"
                      >
                        {t('Done')}
                      </button>
                      <button
                        type="button"
                        onClick={() => testProvider(provider.id)}
                        disabled={!hasKey || testStatus?.status === 'pending'}
                        className="btn-secondary !min-h-[42px]"
                      >
                        {testStatus?.status === 'pending' ? t('Testing…') : t('Test')}
                      </button>
                      {hasKey && (
                        <button
                          type="button"
                          onClick={() => {
                            setKeys((curr) => ({ ...curr, [provider.id]: '' }));
                            setKeyTests((curr) => ({ ...curr, [provider.id]: null }));
                            setEditing((curr) => ({ ...curr, [provider.id]: false }));
                          }}
                          className="btn-ghost !min-h-[42px] text-light-danger dark:text-dark-danger hover:bg-light-danger/10 dark:hover:bg-dark-danger/10"
                        >
                          {t('Clear')}
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                    <div className="flex-1 min-w-0">
                      <KeyReveal
                        value={value}
                        label={`${provider.name} API key`}
                        mode={revealMode}
                        hideAfter={5000}
                        prefix={3}
                        suffix={4}
                        width="100%"
                        radius={10}
                        stagger={14}
                        background={isDark ? '#171717' : '#f5f5f5'}
                        color={isDark ? '#fafafa' : '#0a0a0a'}
                        accent={isDark ? '#4ade80' : '#059669'}
                        borderColor={isDark ? '#2b2b2b' : '#d4d4d4'}
                        showIcon
                        copyable
                      />
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setEditing((curr) => ({ ...curr, [provider.id]: true }))}
                        className="btn-secondary !min-h-[44px] !px-3.5"
                      >
                        {t('Edit')}
                      </button>
                      <button
                        type="button"
                        onClick={() => testProvider(provider.id)}
                        disabled={testStatus?.status === 'pending'}
                        className="btn-secondary !min-h-[44px] !px-3.5"
                      >
                        {testStatus?.status === 'pending' ? 'Testing…' : 'Test'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setKeys((curr) => ({ ...curr, [provider.id]: '' }));
                          setKeyTests((curr) => ({ ...curr, [provider.id]: null }));
                          setEditing((curr) => ({ ...curr, [provider.id]: false }));
                        }}
                        className="btn-ghost !min-h-[44px] text-light-danger dark:text-dark-danger hover:bg-light-danger/10 dark:hover:bg-dark-danger/10"
                      >
                        {t('Clear')}
                      </button>
                    </div>
                  </div>
                )}

                {testStatus?.status === 'failed' && testStatus.message && (
                  <p className="text-[12px] text-light-danger dark:text-dark-danger" role="alert">
                    {testStatus.message}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Appearance & Model Preferences */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className="surface-card p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="text-[15px] font-semibold text-light-text dark:text-dark-text">{t('Appearance')}</h2>
            <p className="text-[13px] text-light-muted dark:text-dark-muted">
              {t('Color palette')}: <span className="font-mono text-light-text dark:text-dark-text">{colorTheme}</span>. {t('Display mode')}: <span className="font-mono capitalize text-light-text dark:text-dark-text">{t(theme)}</span>.
            </p>
          </div>
          <div className="flex items-center justify-between gap-3 pt-2 border-t border-light-border-subtle dark:border-dark-border-subtle">
            <div className="flex flex-col">
              <span className="text-[13px] text-light-text-soft dark:text-dark-text-soft">{t('Color Theme')}</span>
              <span className="text-[11px] text-light-muted dark:text-dark-muted">{t('Cycles through available palettes')}</span>
            </div>
            <button type="button" onClick={onCycleColorTheme} className="btn-secondary !min-h-9 !px-3.5 !text-[13px]">
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                palette
              </span>
              <span>{t('Next Palette')}</span>
            </button>
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-light-border-subtle dark:border-dark-border-subtle pt-3">
            <div className="flex flex-col">
              <span className="text-[13px] text-light-text-soft dark:text-dark-text-soft">Display mode</span>
              <span className="text-[11px] text-light-muted dark:text-dark-muted">{t('Currently')} {t(theme)}</span>
            </div>
            <ThemeModeToggle theme={theme} onToggleTheme={toggleTheme} />
          </div>
        </section>

        <section className="surface-card p-5 sm:p-6 flex flex-col gap-4">
          <h2 className="text-[15px] font-semibold text-light-text dark:text-dark-text">{t('Model Preferences')}</h2>
          <div className="flex flex-col gap-3">
            <label className="flex flex-col gap-1.5">
              <span className="text-[12px] font-medium text-light-muted dark:text-dark-muted">
                {t('Preferred Synthesis Model')}
              </span>
              <select
                value={synthesizer}
                onChange={(e) => setSynthesizer(e.target.value)}
                className="input-field font-mono text-[12px]"
              >
                <option value="auto">{t('Automatic fallback (eligible model)')}</option>
                {models.map((m) => (
                  <option key={m.id} value={m.id}>{m.name} ({m.id})</option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-[12px] font-medium text-light-muted dark:text-dark-muted">
                {t('Max Parallel Requests')}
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
        </section>
      </div>

      {/* Danger Zone: Purge Local History */}
      <section className="rounded-xl border border-light-danger/35 dark:border-dark-danger/35 bg-light-danger/5 dark:bg-dark-danger/5 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-[15px] font-semibold text-light-danger dark:text-dark-danger">
            {t('Purge Local IndexedDB History')}
          </h2>
          <p className="text-[13px] text-light-text-soft dark:text-dark-text-soft">
            Permanently deletes all {historyCount} saved {historyCount === 1 ? 'prompt' : 'prompts'}, responses, reviews, and syntheses from this browser profile.
          </p>
        </div>
        <button
          type="button"
          onClick={onPurgeHistory}
          disabled={!historyCount}
          className="btn-danger shrink-0"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">delete_sweep</span>
          <span>{t('Purge All Data')}</span>
        </button>
      </section>
    </main>
  );
}
