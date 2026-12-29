import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { clearDebates, listDebates, removeDebate, saveDebate, toHistoryRecord } from './history.js';
import { buildReviewPairs, orderSynthesizerCandidates } from './debate.js';
import { DEFAULT_MAX_MODELS, FALLBACK_MODELS, INITIAL_CONCURRENCY } from './constants.js';
import { COLOR_THEMES, nextColorTheme } from './colorThemes.js';
import { apiPost, apiStream, keyForModel, localStatus, mapConcurrent } from './lib/api.js';
import { downloadMarkdown, toMarkdown } from './lib/markdown.js';
import SiteHeader from './SiteHeader.jsx';
import ThemeModeToggle from './ThemeModeToggle.jsx';
import WorkspaceSidebar from './WorkspaceSidebar.jsx';
import HowToUse from './HowToUse.jsx';
import LandingPage from './views/LandingPage.jsx';
import DashboardPage from './views/DashboardPage.jsx';
import DebateWorkspace from './views/DebateWorkspace.jsx';
import SettingsPage from './views/SettingsPage.jsx';
import HistoryPage from './views/HistoryPage.jsx';
import { RouteTransition } from './views/SharedUI.jsx';
import { useLocale } from './i18n.jsx';

const APP_PATHS = ['/', '/debate', '/history', '/how-to-use', '/settings', '/dashboard'];

const DRAWER_NAV = [
  { href: '/', label: 'Home', icon: 'home' },
  { href: '/dashboard', label: 'Dashboard', icon: 'space_dashboard' },
  { href: '/debate', label: 'Compare Workspace', icon: 'compare_arrows' },
  { href: '/history', label: 'History', icon: 'history' },
  { href: '/settings', label: 'Settings & Keys', icon: 'key' },
  { href: '/how-to-use', label: 'Security & Docs', icon: 'description' },
];

function readInitialTab() {
  if (typeof window === 'undefined') return 'compare';
  const tab = new URLSearchParams(window.location.search).get('tab');
  return tab === 'review' || tab === 'synthesis' ? tab : 'compare';
}

function collectUsage(results = [], reviews = [], synthesis = null) {
  const all = [...results, ...reviews, ...(synthesis ? [synthesis] : [])];
  return {
    inputTokens: all.reduce((sum, item) => sum + (item?.usage?.inputTokens ?? 0), 0),
    outputTokens: all.reduce((sum, item) => sum + (item?.usage?.outputTokens ?? 0), 0),
  };
}

export default function AppV2() {
  const { t } = useLocale();
  const [currentPath, setCurrentPath] = useState(() =>
    typeof window === 'undefined' ? '/' : window.location.pathname,
  );
  const [workspaceTab, setWorkspaceTab] = useState(readInitialTab);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [colorTheme, setColorTheme] = useState(() => window.localStorage.getItem('dualmind-color-theme') || 'monochrome');

  const normalizedPath = currentPath.replace(/\/$/, '') || '/';
  const isGuide = normalizedPath === '/how-to-use';
  const isHistory = normalizedPath === '/history';
  const isWorkspace = normalizedPath === '/debate';
  const isSettings = normalizedPath === '/settings';
  const isDashboard = normalizedPath === '/dashboard';
  const isHome = !isGuide && !isHistory && !isWorkspace && !isSettings && !isDashboard;
  const usesSidebar = isDashboard || isWorkspace || isSettings || isHistory;

  const [theme, setTheme] = useState(() => {
    if (typeof window === 'undefined') return 'dark';
    return window.localStorage.getItem('dualmind-theme') || 'dark';
  });

  const [models, setModels] = useState(FALLBACK_MODELS);
  const [maxModels, setMaxModels] = useState(DEFAULT_MAX_MODELS);
  const [maxParallelRequests, setMaxParallelRequests] = useState(INITIAL_CONCURRENCY);
  const [keys, setKeys] = useState({ openai: '', gemini: '', anthropic: '' });
  const [keyTests, setKeyTests] = useState({});
  const [selected, setSelected] = useState(['gpt-5.5', 'gemini-3.8-flash']);
  const [prompt, setPrompt] = useState('');
  const [concurrency, setConcurrency] = useState(INITIAL_CONCURRENCY);
  const [synthesizer, setSynthesizer] = useState('auto');
  const [run, setRun] = useState(null);
  const runRef = useRef(null);
  const busyRef = useRef(false);
  const abortRef = useRef(null);
  const [isBusy, setIsBusy] = useState(false);
  const [stage, setStage] = useState('');
  const [history, setHistory] = useState([]);
  const [historySearch, setHistorySearch] = useState('');
  const [historyError, setHistoryError] = useState('');
  const [modelsError, setModelsError] = useState('');
  const [notice, setNotice] = useState('');

  const modelsById = useMemo(
    () => Object.fromEntries(models.map((m) => [m.id, m])),
    [models],
  );
  const selectedModels = useMemo(
    () => selected.map((id) => modelsById[id]).filter(Boolean),
    [selected, modelsById],
  );
  const configuredCount = useMemo(
    () => Object.values(keys).filter((v) => v?.trim()).length,
    [keys],
  );

  function setBusyState(next) {
    busyRef.current = next;
    setIsBusy(next);
  }

  function updateRun(next) {
    runRef.current = next;
    setRun(next);
  }

  function navigateTo(href) {
    if (typeof window === 'undefined') return;
    const destination = new URL(href, window.location.href);
    window.history.pushState({}, '', destination);
    setCurrentPath(destination.pathname);
    const tab = destination.searchParams.get('tab');
    setWorkspaceTab(tab === 'review' || tab === 'synthesis' ? tab : 'compare');
    setMobileDrawerOpen(false);
    window.scrollTo(0, 0);
  }

  function selectWorkspaceTab(tab) {
    setWorkspaceTab(tab);
    if (typeof window !== 'undefined' && normalizedPath === '/debate') {
      const url = new URL(window.location.href);
      if (tab === 'compare') url.searchParams.delete('tab');
      else url.searchParams.set('tab', tab);
      window.history.replaceState({}, '', url);
    }
  }

  async function refreshHistory() {
    try {
      setHistory(await listDebates());
      setHistoryError('');
    } catch (error) {
      setHistoryError(error.message);
    }
  }

  // Load model registry and local IndexedDB history
  useEffect(() => {
    fetch('/api/models')
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Model registry unavailable'))))
      .then((payload) => {
        if (payload.models?.length) setModels(payload.models);
        if (Number.isInteger(payload.maxSelectedModels)) setMaxModels(payload.maxSelectedModels);
        if (Number.isInteger(payload.maxParallelRequests)) {
          setMaxParallelRequests(payload.maxParallelRequests);
          setConcurrency((c) => Math.min(c, payload.maxParallelRequests));
        }
      })
      .catch(() => {
        setModelsError('Using the built-in model list; the API model registry could not be loaded.');
      });

    listDebates()
      .then((items) => {
        setHistory(items);
        const requestedRun = new URLSearchParams(window.location.search).get('run');
        const savedRun = requestedRun && items.find((item) => item.id === requestedRun);
        if (savedRun) {
          updateRun({ ...savedRun, status: savedRun.status ?? 'complete' });
          setPrompt(savedRun.prompt);
          setSelected(savedRun.selectedModels ?? []);
        }
      })
      .catch((error) => setHistoryError(error.message));
  }, []);

  // Sync theme class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    window.localStorage.setItem('dualmind-theme', theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#0a0a0a' : '#ffffff');
  }, [theme]);

  useEffect(() => {
    document.documentElement.dataset.colorTheme = colorTheme;
    window.localStorage.setItem('dualmind-color-theme', colorTheme);
  }, [colorTheme]);

  // Document title per route
  useEffect(() => {
    if (isGuide) return;
    const titles = {
      '/': 'DualMind AI — One Question. Multiple Minds.',
      '/dashboard': 'Dashboard — DualMind AI',
      '/debate': 'AI Comparison Workspace — DualMind AI',
      '/history': 'Debate History — DualMind AI',
      '/settings': 'Settings & Keys — DualMind AI',
    };
    document.title = t(titles[normalizedPath] ?? titles['/']);
  }, [isGuide, normalizedPath, t]);

  // SPA link interception & back/forward history sync
  useEffect(() => {
    const syncRoute = () => {
      setCurrentPath(window.location.pathname);
      setWorkspaceTab(readInitialTab());
      const requestedRun = new URLSearchParams(window.location.search).get('run');
      const savedRun = requestedRun && history.find((item) => item.id === requestedRun);
      if (savedRun) {
        setPrompt(savedRun.prompt);
        setSelected(savedRun.selectedModels ?? []);
        updateRun({ ...savedRun, status: savedRun.status ?? 'complete' });
      }
    };

    const handleClick = (event) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      const anchor = event.target instanceof Element ? event.target.closest('a[href]') : null;
      if (!anchor || anchor.target || anchor.hasAttribute('download')) return;
      const destination = new URL(anchor.href, window.location.href);
      const destPath = destination.pathname.replace(/\/$/, '') || '/';
      if (destination.origin !== window.location.origin || !APP_PATHS.includes(destPath)) return;
      if (destination.hash && destination.pathname === window.location.pathname) return;
      if (destination.pathname === window.location.pathname && destination.search === window.location.search) {
        return;
      }
      event.preventDefault();
      navigateTo(destination.href);
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setMobileDrawerOpen(false);
    };

    window.addEventListener('click', handleClick);
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('click', handleClick);
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [history]);

  // Cancel in-flight requests on unmount
  useEffect(() => () => abortRef.current?.abort(), []);

  function toggleTheme() {
    setTheme((curr) => (curr === 'dark' ? 'light' : 'dark'));
  }

  function cycleColorTheme() {
    setColorTheme((current) => nextColorTheme(current).id);
  }

  function toggleModel(id) {
    setSelected((curr) =>
      curr.includes(id)
        ? curr.filter((m) => m !== id)
        : curr.length >= maxModels
          ? curr
          : [...curr, id],
    );
  }

  function handleNewComparison() {
    abortRef.current?.abort();
    setBusyState(false);
    setStage('');
    setNotice('');
    updateRun(null);
    setPrompt('');
    navigateTo('/debate');
  }

  function stopRun() {
    abortRef.current?.abort();
    setNotice('Generation stopped by user. Any completed responses remain available.');
  }

  async function testProvider(provider) {
    const model = models.find((m) => m.provider === provider);
    const apiKey = keys[provider]?.trim();
    if (!model || !apiKey) return;
    setKeyTests((curr) => ({ ...curr, [provider]: { status: 'pending' } }));
    try {
      const result = await apiPost('/api/provider-test', { modelId: model.id, apiKey });
      setKeyTests((curr) => ({ ...curr, [provider]: { status: 'connected', model: result.model } }));
    } catch (error) {
      setKeyTests((curr) => ({ ...curr, [provider]: { status: 'failed', message: error.message } }));
    }
  }

  function saveToHistory(value) {
    if (!value) return;
    saveDebate(toHistoryRecord(value))
      .then(refreshHistory)
      .catch((error) => setHistoryError(`${error.message} The current result is still available in this tab.`));
  }

  async function synthesize(current, signal) {
    const answerResults = current.results
      .filter((item) => item.status === 'success' && item.text?.trim())
      .map(({ modelId, text }) => ({ modelId, text }));
    const eligible = current.selectedModels
      .map((id) => modelsById[id])
      .filter((m) => m && keyForModel(m, keys));
    const ordered = orderSynthesizerCandidates(
      eligible,
      answerResults.map((a) => a.modelId),
      synthesizer,
    );
    const attempts = [];
    for (const model of ordered) {
      if (signal?.aborted) break;
      try {
        const result = await apiPost(
          '/api/synthesize',
          {
            prompt: current.prompt,
            modelId: model.id,
            apiKey: keyForModel(model, keys),
            results: answerResults,
            reviews: current.reviews.map(({ reviewerModel, targetModel, status, review }) => ({
              reviewerModel,
              targetModel,
              status,
              review,
            })),
          },
          signal,
        );
        return {
          ...current,
          synthesis: {
            ...result,
            status: 'success',
            attempts,
            selectionReason:
              synthesizer === model.id
                ? 'Preferred model selected in settings.'
                : synthesizer !== 'auto'
                  ? 'Fallback: the preferred synthesizer was unavailable.'
                  : answerResults.some((a) => a.modelId === model.id)
                    ? 'Chosen from models that returned an original answer.'
                    : 'Fallback: original-answer models were unavailable.',
          },
        };
      } catch (error) {
        if (error?.name === 'AbortError') {
          return {
            ...current,
            synthesis: {
              status: 'aborted',
              attempts,
              error: { code: 'ABORTED', message: 'Synthesis was stopped.' },
            },
          };
        }
        attempts.push({
          modelId: model.id,
          status: localStatus(error),
          error: { code: error.code ?? 'REQUEST_FAILED', message: error.message },
        });
      }
    }
    return {
      ...current,
      synthesis: {
        status: 'error',
        attempts,
        error: {
          code: 'SYNTHESIS_FAILED',
          message: 'No eligible model could synthesize the available answers. Your original responses remain available.',
        },
      },
    };
  }

  async function runDebate({ prior = null, retryOnlyModel = null } = {}) {
    if (busyRef.current) return;
    const requestedModels = prior?.selectedModels
      ? prior.selectedModels.map((id) => modelsById[id]).filter(Boolean)
      : selectedModels;
    const chosen = requestedModels.filter((m) => keyForModel(m, keys));
    const question = prior?.prompt ?? prompt.trim();

    if (!question) {
      setNotice('Enter a question first.');
      return;
    }
    if (!requestedModels.length) {
      setNotice('Select at least one model.');
      return;
    }
    if (!chosen.length) {
      setNotice('Add an API key for at least one selected provider in Settings to start a run.');
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    setBusyState(true);

    const skippedProviders = [
      ...new Set(requestedModels.filter((m) => !keyForModel(m, keys)).map((m) => m.provider)),
    ];
    setNotice(
      skippedProviders.length
        ? `Skipping unconfigured provider(s): ${skippedProviders.join(', ')}.`
        : '',
    );

    const base = prior ?? {
      id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}`,
      prompt: question,
      selectedModels: chosen.map((m) => m.id),
      results: chosen.map((m) => ({
        modelId: m.id,
        provider: m.provider,
        status: 'queued',
        text: null,
        error: null,
      })),
      reviews: [],
      synthesis: null,
      status: 'running',
      createdAt: new Date().toISOString(),
      usage: null,
    };

    updateRun({ ...base, status: 'running', synthesis: null });

    try {
      setStage('Generating independent answers');
      let currentResults = [...base.results];
      const generationTargets = chosen.filter((m) => {
        if (retryOnlyModel && m.id !== retryOnlyModel) return false;
        const old = currentResults.find((item) => item.modelId === m.id);
        return !old || old.status !== 'success';
      });

      for (const model of generationTargets) {
        currentResults = currentResults.map((item) =>
          item.modelId === model.id ? { ...item, status: 'pending', error: null } : item,
        );
      }
      updateRun({ ...base, status: 'running', results: [...currentResults], synthesis: null });

      await mapConcurrent(generationTargets, concurrency, async (model) => {
        const key = keyForModel(model, keys);
        let result;
        let streamedText = '';
        try {
          result = await apiStream(
            '/api/generate/stream',
            { prompt: question, modelId: model.id, apiKey: key },
            (delta) => {
              streamedText += delta;
              currentResults = currentResults.map((item) =>
                item.modelId === model.id ? { ...item, status: 'pending', text: streamedText } : item,
              );
              updateRun({
                ...base,
                status: 'running',
                results: [...currentResults],
                reviews: base.reviews ?? [],
                synthesis: null,
              });
            },
            controller.signal,
          );
          result = { ...result, status: 'success', text: streamedText };
        } catch (error) {
          if (error?.name === 'AbortError') {
            result = {
              status: 'aborted',
              text: streamedText || null,
              error: { code: 'ABORTED', message: 'Stopped before completion.' },
            };
          } else {
            result = {
              status: localStatus(error),
              text: streamedText || null,
              error: { code: error.code ?? 'REQUEST_FAILED', message: error.message },
            };
          }
        }
        currentResults = currentResults.map((item) =>
          item.modelId === model.id
            ? { ...item, ...result, modelId: model.id, provider: model.provider }
            : item,
        );
        updateRun({
          ...base,
          status: 'running',
          results: [...currentResults],
          reviews: base.reviews ?? [],
          synthesis: null,
        });
      });

      const successful = currentResults.filter((item) => item.status === 'success' && item.text?.trim());
      let currentReviews = [...(base.reviews ?? [])];

      if (!controller.signal.aborted && successful.length > 0 && chosen.length > 1) {
        setStage('Cross-reviewing peer answers');
        const reviewTargets = buildReviewPairs(
          chosen.map((m) => m.id),
          currentResults,
          currentReviews,
        ).map((pair) => ({
          ...pair,
          reviewer: chosen.find((m) => m.id === pair.reviewerModel),
          target: currentResults.find((item) => item.modelId === pair.targetModel),
        }));

        currentReviews = currentReviews.filter(
          (item) =>
            !reviewTargets.some(
              (pair) => item.reviewerModel === pair.reviewerModel && item.targetModel === pair.targetModel,
            ),
        );
        for (const pair of reviewTargets) {
          currentReviews.push({
            reviewerModel: pair.reviewerModel,
            targetModel: pair.targetModel,
            status: 'pending',
            review: null,
            error: null,
          });
        }
        updateRun({ ...base, status: 'running', results: currentResults, reviews: [...currentReviews], synthesis: null });

        await mapConcurrent(reviewTargets, concurrency, async ({ reviewer, target }) => {
          if (controller.signal.aborted) return;
          let outcome;
          try {
            outcome = await apiPost(
              '/api/review',
              {
                prompt: question,
                modelId: reviewer.id,
                apiKey: keyForModel(reviewer, keys),
                answer: target.text,
                targetModel: target.modelId,
              },
              controller.signal,
            );
          } catch (error) {
            if (error?.name === 'AbortError') {
              outcome = { status: 'aborted', error: { code: 'ABORTED', message: 'Review stopped.' } };
            } else {
              outcome = {
                status: localStatus(error),
                error: { code: error.code ?? 'REQUEST_FAILED', message: error.message },
              };
            }
          }
          currentReviews = currentReviews.map((item) =>
            item.reviewerModel === reviewer.id && item.targetModel === target.modelId
              ? { ...item, ...outcome }
              : item,
          );
          updateRun({ ...base, status: 'running', results: currentResults, reviews: [...currentReviews], synthesis: null });
        });
      }

      let current = { ...base, status: 'running', results: currentResults, reviews: currentReviews, synthesis: null };
      if (!successful.length) {
        current = {
          ...current,
          status: 'partial',
          synthesis: {
            status: 'error',
            error: {
              code: 'NO_USABLE_ANSWERS',
              message: 'No selected model returned an answer. Check your key, credits, model access, and network, then retry.',
            },
          },
        };
      } else if (chosen.length === 1) {
        current = {
          ...current,
          synthesis: {
            status: 'success',
            modelId: successful[0].modelId,
            text: successful[0].text,
            selectionReason: 'Single-model response; no peer review or synthesis call was made.',
            reviewCoverage: { completed: 0, total: 0 },
          },
        };
      } else if (!controller.signal.aborted) {
        setStage('Preparing final synthesis');
        current = await synthesize(current, controller.signal);
      }

      current = {
        ...current,
        status: current.synthesis?.status === 'success' ? 'complete' : 'partial',
        usage: collectUsage(currentResults, currentReviews, current.synthesis),
      };
      updateRun(current);
      saveToHistory(current);
    } finally {
      abortRef.current = null;
      setBusyState(false);
      setStage('');
    }
  }

  async function retryModel(modelId) {
    const current = runRef.current;
    if (!current || busyRef.current) return;
    const model = modelsById[modelId];
    if (!model || !keyForModel(model, keys)) {
      setNotice('Add this provider’s key in Settings before retrying.');
      return;
    }
    const cleared = {
      ...current,
      results: current.results.map((item) =>
        item.modelId === modelId ? { ...item, status: 'queued', text: null, error: null } : item,
      ),
    };
    await runDebate({ prior: cleared, retryOnlyModel: modelId });
  }

  async function retrySynthesis() {
    if (!runRef.current || busyRef.current) return;
    const controller = new AbortController();
    abortRef.current = controller;
    setBusyState(true);
    setStage('Regenerating synthesis');
    const current = { ...runRef.current, synthesis: { status: 'pending' } };
    updateRun(current);
    try {
      const next = await synthesize(current, controller.signal);
      const finished = {
        ...next,
        status: next.synthesis?.status === 'success' ? 'complete' : 'partial',
        usage: collectUsage(next.results, next.reviews, next.synthesis),
      };
      updateRun(finished);
      saveToHistory(finished);
    } finally {
      abortRef.current = null;
      setBusyState(false);
      setStage('');
    }
  }

  async function retryFailedReviews() {
    const current = runRef.current;
    if (!current || busyRef.current) return;
    const failed = current.reviews.filter((item) => ['error', 'timeout', 'aborted'].includes(item.status));
    if (!failed.length) return;
    const controller = new AbortController();
    abortRef.current = controller;
    setBusyState(true);
    setStage('Retrying failed peer reviews');
    let currentReviews = current.reviews.map((item) =>
      failed.includes(item) ? { ...item, status: 'pending', error: null } : item,
    );
    updateRun({ ...current, status: 'running', reviews: [...currentReviews], synthesis: null });
    try {
      await mapConcurrent(failed, concurrency, async (review) => {
        if (controller.signal.aborted) return;
        const reviewer = modelsById[review.reviewerModel];
        const target = current.results.find(
          (item) => item.modelId === review.targetModel && item.status === 'success',
        );
        let outcome;
        if (!reviewer || !keyForModel(reviewer, keys)) {
          outcome = { status: 'error', error: { code: 'NOT_CONFIGURED', message: 'Add this reviewer’s provider key before retrying.' } };
        } else if (!target?.text) {
          outcome = { status: 'error', error: { code: 'TARGET_UNAVAILABLE', message: 'Target model has no successful answer to review.' } };
        } else {
          try {
            outcome = await apiPost(
              '/api/review',
              {
                prompt: current.prompt,
                modelId: reviewer.id,
                apiKey: keyForModel(reviewer, keys),
                answer: target.text,
                targetModel: target.modelId,
              },
              controller.signal,
            );
          } catch (error) {
            outcome = {
              status: localStatus(error),
              error: { code: error.code ?? 'REQUEST_FAILED', message: error.message },
            };
          }
        }
        currentReviews = currentReviews.map((item) =>
          item.reviewerModel === review.reviewerModel && item.targetModel === review.targetModel
            ? { ...item, ...outcome }
            : item,
        );
        updateRun({ ...current, status: 'running', reviews: [...currentReviews], synthesis: null });
      });
      const updated = { ...current, reviews: currentReviews, synthesis: null };
      const next = await synthesize(updated, controller.signal);
      const finished = {
        ...next,
        status: next.synthesis?.status === 'success' ? 'complete' : 'partial',
        usage: collectUsage(next.results, next.reviews, next.synthesis),
      };
      updateRun(finished);
      saveToHistory(finished);
    } finally {
      abortRef.current = null;
      setBusyState(false);
      setStage('');
    }
  }

  function openHistory(item) {
    setPrompt(item.prompt);
    setSelected(item.selectedModels ?? []);
    updateRun({ ...item, status: item.status ?? 'complete' });
    setNotice('Loaded a browser-local debate. API keys are never stored in history.');
    navigateTo(`/debate?run=${encodeURIComponent(item.id)}`);
  }

  async function deleteHistory(id) {
    try {
      await removeDebate(id);
      await refreshHistory();
    } catch (error) {
      setHistoryError(error.message);
    }
  }

  async function clearHistory() {
    if (!window.confirm('Clear all debates stored in this browser? This cannot be undone.')) return;
    try {
      await clearDebates();
      await refreshHistory();
    } catch (error) {
      setHistoryError(error.message);
    }
  }

  function exportAnswer() {
    if (!run) return;
    downloadMarkdown(`dualmind-${new Date(run.createdAt).toISOString().slice(0, 10)}.md`, toMarkdown(run, modelsById));
  }

  function exportHistoryItem(item) {
    downloadMarkdown(`dualmind-${new Date(item.createdAt).toISOString().slice(0, 10)}.md`, toMarkdown(item, modelsById));
  }

  function exportAllHistory() {
    const markdown = history.map((item) => toMarkdown(item, modelsById)).join('\n\n---\n\n');
    downloadMarkdown(`dualmind-history-${new Date().toISOString().slice(0, 10)}.md`, markdown);
  }

  function handleDashboardStart() {
    navigateTo('/debate');
    if (prompt.trim()) {
      window.setTimeout(() => runDebate(), 0);
    }
  }

  if (isGuide) {
    return (
      <HowToUse
        theme={theme}
        onToggleTheme={toggleTheme}
        colorTheme={colorTheme}
        onCycleColorTheme={cycleColorTheme}
        onOpenMenu={() => setMobileDrawerOpen(true)}
      />
    );
  }

  return (
    <div className="page-shell bg-light-canvas dark:bg-dark-canvas text-light-text dark:text-dark-text">
      <SiteHeader
        theme={theme}
        onToggleTheme={toggleTheme}
        colorTheme={colorTheme}
        onCycleColorTheme={cycleColorTheme}
        currentPath={normalizedPath}
        onOpenMenu={() => setMobileDrawerOpen(true)}
        workspaceMode={usesSidebar}
      />

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileDrawerOpen && (
          <>
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setMobileDrawerOpen(false)}
              className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] lg:hidden"
              aria-hidden="true"
            />
            <motion.aside
              key="drawer"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              aria-label="Mobile navigation"
              className="fixed inset-y-0 left-0 z-50 w-[280px] max-w-[85vw] bg-light-surface dark:bg-dark-surface border-r border-light-border-subtle dark:border-dark-border-subtle flex flex-col lg:hidden"
            >
              <div className="p-4 flex items-center justify-between border-b border-light-border-subtle dark:border-dark-border-subtle">
                <span className="font-semibold text-[15px] text-light-text dark:text-dark-text tracking-tight">
                  DualMind AI
                </span>
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  aria-label="Close navigation menu"
                  className="inline-flex items-center justify-center w-8 h-8 rounded-md text-light-muted dark:text-dark-muted hover:text-light-text dark:hover:text-dark-text hover:bg-light-surface-raised dark:hover:bg-dark-surface-raised"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">close</span>
                </button>
              </div>
              <nav className="p-3 flex flex-col gap-0.5 flex-1 overflow-y-auto">
                {DRAWER_NAV.map((item) => {
                  const active = normalizedPath === item.href.split('?')[0] && (!item.href.includes('?') || item.href.endsWith(`=${workspaceTab}`));
                  return (
                    <a
                      key={item.label}
                      href={item.href}
                      aria-current={active ? 'page' : undefined}
                      className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[14px] font-medium transition-colors ${
                        active
                          ? 'bg-light-surface-raised dark:bg-dark-surface-raised text-light-text dark:text-dark-text'
                          : 'text-light-muted dark:text-dark-muted hover:text-light-text dark:hover:text-dark-text hover:bg-light-surface-raised/60 dark:hover:bg-dark-surface-raised/60'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">{item.icon}</span>
                      <span>{t(item.label)}</span>
                    </a>
                  );
                })}
              </nav>
              {!usesSidebar && <div className="p-4 border-t border-light-border-subtle dark:border-dark-border-subtle flex flex-col gap-3">
                <div className="flex items-center justify-between gap-3 rounded-lg border border-light-border-subtle bg-light-surface-muted/60 px-3 py-2 dark:border-dark-border-subtle dark:bg-dark-surface-muted/60">
                  <div>
                    <p className="text-[12px] font-medium text-light-text dark:text-dark-text">Display mode</p>
                    <p className="text-[11px] capitalize text-light-muted dark:text-dark-muted">{theme}</p>
                  </div>
                  <ThemeModeToggle theme={theme} onToggleTheme={toggleTheme} />
                </div>
                <button
                  type="button"
                  onClick={cycleColorTheme}
                  aria-label={`Change color theme. Current theme: ${COLOR_THEMES.find((item) => item.id === colorTheme)?.label ?? 'Monochrome'}`}
                  className="btn-secondary w-full justify-center"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">palette</span>
                  <span>Color: {COLOR_THEMES.find((item) => item.id === colorTheme)?.label ?? 'Monochrome'}</span>
                </button>
              </div>}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {usesSidebar ? (
        <div className="flex-1 flex min-w-0">
          <WorkspaceSidebar
            currentPath={normalizedPath}
            workspaceTab={workspaceTab}
            onSelectWorkspaceTab={selectWorkspaceTab}
            onNewComparison={handleNewComparison}
            recentHistory={history}
            onOpenHistory={openHistory}
          />
          <RouteTransition routeKey={normalizedPath}>
            {isDashboard && (
              <DashboardPage
                prompt={prompt}
                setPrompt={setPrompt}
                models={models}
                selected={selected}
                maxModels={maxModels}
                toggleModel={toggleModel}
                keys={keys}
                history={history}
                configuredCount={configuredCount}
                openHistory={openHistory}
                modelsById={modelsById}
                onStartComparison={handleDashboardStart}
              />
            )}
            {isSettings && (
              <SettingsPage
                keys={keys}
                setKeys={setKeys}
                keyTests={keyTests}
                setKeyTests={setKeyTests}
                testProvider={testProvider}
                toggleTheme={toggleTheme}
                theme={theme}
                colorTheme={colorTheme}
                onCycleColorTheme={cycleColorTheme}
                models={models}
                synthesizer={synthesizer}
                setSynthesizer={setSynthesizer}
                concurrency={concurrency}
                setConcurrency={setConcurrency}
                maxParallelRequests={maxParallelRequests}
                onPurgeHistory={clearHistory}
                historyCount={history.length}
              />
            )}
            {isHistory && (
              <HistoryPage
                history={history}
                historySearch={historySearch}
                setHistorySearch={setHistorySearch}
                historyError={historyError}
                modelsById={modelsById}
                exportAllHistory={exportAllHistory}
                clearHistory={clearHistory}
                exportHistoryItem={exportHistoryItem}
                deleteHistory={deleteHistory}
                openHistory={openHistory}
              />
            )}
            {isWorkspace && (
              <DebateWorkspace
                run={run}
                prompt={prompt}
                setPrompt={setPrompt}
                stage={stage}
                notice={notice}
                models={models}
                selected={selected}
                maxModels={maxModels}
                toggleModel={toggleModel}
                keys={keys}
                modelsById={modelsById}
                modelsError={modelsError}
                isBusy={isBusy}
                synthesizer={synthesizer}
                setSynthesizer={setSynthesizer}
                concurrency={concurrency}
                setConcurrency={setConcurrency}
                maxParallelRequests={maxParallelRequests}
                workspaceTab={workspaceTab}
                setWorkspaceTab={selectWorkspaceTab}
                onRunDebate={() => runDebate()}
                onStop={stopRun}
                onRetryModel={retryModel}
                onRetryReviews={retryFailedReviews}
                onRetrySynthesis={retrySynthesis}
                onExportAnswer={exportAnswer}
              />
            )}
          </RouteTransition>
        </div>
      ) : (
        <RouteTransition routeKey={normalizedPath}>
          <LandingPage theme={theme} />
        </RouteTransition>
      )}
    </div>
  );
}
