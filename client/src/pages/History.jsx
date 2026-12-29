import React, { useEffect, useState } from 'react';
import SiteHeader from '../SiteHeader.jsx';
import { useTheme } from '../ThemeProvider.jsx';
import { listDebates, clearDebates, removeDebate } from '../history.js';
import { FALLBACK_MODELS } from '../constants.js';
import ShineBorder from '../ShineBorder.jsx';

export function toMarkdown(run, modelsById) {
  const answers = run.results.map((result) => `## ${modelsById[result.modelId]?.name ?? result.modelId} (${result.status})\n\n${result.text ?? result.error?.message ?? 'No response'}`).join('\n\n');
  const reviews = run.reviews.map((review) => `### ${modelsById[review.reviewerModel]?.name ?? review.reviewerModel} → ${modelsById[review.targetModel]?.name ?? review.targetModel}: ${review.status}\n\n${review.review?.assessment ?? review.error?.message ?? 'No review'}`).join('\n\n');
  return `# DualMind AI debate\n\n## Question\n\n${run.prompt}\n\n## Final answer\n\n${run.synthesis?.text ?? run.synthesis?.error?.message ?? 'No synthesis'}\n\n## Model answers\n\n${answers}\n\n## Peer reviews\n\n${reviews || 'Not available (single-model response).'}\n`;
}

export default function HistoryPage() {
  const { theme } = useTheme();
  const [history, setHistory] = useState([]);
  const [historySearch, setHistorySearch] = useState('');
  const [historyError, setHistoryError] = useState('');
  const [models, setModels] = useState(FALLBACK_MODELS);

  const modelsById = Object.fromEntries(models.map((model) => [model.id, model]));
  const filteredHistory = history.filter((item) => `${item.prompt} ${(item.selectedModels ?? []).map((id) => modelsById[id]?.name ?? id).join(' ')}`.toLowerCase().includes(historySearch.trim().toLowerCase()));

  async function refreshHistory() {
    try { setHistory(await listDebates()); setHistoryError(''); }
    catch (error) { setHistoryError(error.message); }
  }

  useEffect(() => {
    document.title = 'Debate History — DualMind AI';
    const description = document.querySelector('meta[name="description"]');
    if (description) description.setAttribute('content', 'Saved only in this browser. Provider keys are never included in saved debates.');
    fetch('/api/models').then((response) => response.json()).then((payload) => { if (payload.models?.length) setModels(payload.models); }).catch(() => {});
    refreshHistory();
  }, []);

  async function deleteHistory(id) {
    try { await removeDebate(id); await refreshHistory(); }
    catch (error) { setHistoryError(error.message); }
  }

  async function clearHistory() {
    if (!window.confirm('Clear all debates stored in this browser? This cannot be undone.')) return;
    try { await clearDebates(); await refreshHistory(); }
    catch (error) { setHistoryError(error.message); }
  }

  function downloadText(filename, text) {
    const blob = new Blob([text], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  function exportHistoryItem(item) {
    downloadText(`dualmind-${new Date(item.createdAt).toISOString().slice(0, 10)}.md`, toMarkdown(item, modelsById));
  }

  function exportAllHistory() {
    const markdown = history.map((item) => toMarkdown(item, modelsById)).join('\n\n---\n\n');
    downloadText(`dualmind-history-${new Date().toISOString().slice(0, 10)}.md`, markdown);
  }

  function openHistory(item) {
    window.history.pushState({}, '', `/debate?run=${encodeURIComponent(item.id)}`);
    window.dispatchEvent(new PopStateEvent('popstate'));
  }

  return (
    <div className="app-shell" data-theme={theme}>
      <SiteHeader theme={theme} />
      <main className="page-container">
        <p className="page-eyebrow">Browser-local archive</p>
        <h1 className="section-title" style={{ marginTop: '.45rem', fontSize: 'clamp(1.8rem, 4vw, 2.7rem)' }}>Debate history</h1>
        <p className="section-copy">Saved only in this browser’s IndexedDB. Provider keys are never included in saved debates.</p>
        <div className="history-toolbar">
          <input type="search" className="search-field" value={historySearch} onChange={(event) => setHistorySearch(event.target.value)} placeholder="Search prompts or selected models…" aria-label="Search local debate history"/>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="button-secondary" onClick={exportAllHistory} disabled={!history.length}>Export all to Markdown</button>
            <button type="button" className="button-secondary button-danger" onClick={clearHistory} disabled={!history.length}>Purge Local Storage</button>
          </div>
        </div>
        {historyError && <p className="notice" role="alert">{historyError}</p>}
        <div className="archive-badge" style={{ marginBottom: '.75rem' }}>⌑ Locally Stored · {history.length} {history.length === 1 ? 'debate' : 'debates'}</div>
        {!filteredHistory.length ? (
          <ShineBorder as="section" className="surface-card empty-state">
            <h2>{history.length ? 'No matching debates' : 'No saved debates yet'}</h2>
            <p>{history.length ? 'Try a different search term.' : 'Completed workspace runs appear here automatically. Your history remains in this browser.'}</p>
            {!history.length && <a href="/debate" className="button-primary" style={{ marginTop: '1rem' }}>Open workspace</a>}
          </ShineBorder>
        ) : (
          <ul className="history-list" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {filteredHistory.map((item) => (
              <ShineBorder as="li" className="surface-card history-row" key={item.id}>
                <button type="button" onClick={() => openHistory(item)} className="history-open">
                  <span className="history-prompt">{item.prompt}</span>
                  <span className="history-meta">
                    <span>{new Date(item.updatedAt ?? item.createdAt).toLocaleString()}</span>
                    <span>{(item.selectedModels ?? []).map((id) => modelsById[id]?.name ?? id).join(' · ')}</span>
                    <span>{item.status ?? 'Saved'}</span>
                  </span>
                </button>
                <div className="history-actions">
                  <button type="button" className="small-action" onClick={() => exportHistoryItem(item)}>Export Markdown</button>
                  <button type="button" className="small-action button-danger" onClick={() => deleteHistory(item.id)} aria-label="Delete this debate">Delete</button>
                </div>
              </ShineBorder>
            ))}
          </ul>
        )}
      </main>
      <footer className="site-footer">
        <div className="site-footer-inner">
          <span>⌑ IndexedDB · This browser only</span>
          <a href="/how-to-use" className="footer-link">How keys and history work →</a>
        </div>
      </footer>
    </div>
  );
}
