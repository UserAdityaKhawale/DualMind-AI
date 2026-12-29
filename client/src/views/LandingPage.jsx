import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import PatternWaves from '../components/PatternWaves.jsx';
import SiteFooter from '../SiteFooter.jsx';
import { sectionReveal } from './SharedUI.jsx';
import { useLocale } from '../i18n.jsx';

const STAGES = [
  {
    id: 'ask',
    number: '01',
    short: 'Ask',
    icon: 'edit_note',
    title: 'Submit one prompt to up to four models',
    summary:
      'Write a single technical question once. DualMind dispatches the exact same prompt to every selected provider directly from your browser tab—no copy-pasting between tabs and no account required.',
    metricLabel: 'Inputs',
    metricValue: '1 prompt → N models',
    detail: 'API keys stay in volatile tab memory and are only sent with the operation you trigger.',
  },
  {
    id: 'compare',
    number: '02',
    short: 'Compare',
    icon: 'view_column',
    title: 'Independent parallel SSE streaming',
    summary:
      'Every selected model streams its response independently over Server-Sent Events with no visibility into any other model’s answer. One timeout or rate limit never drops the other responses.',
    metricLabel: 'Execution',
    metricValue: 'N isolated streams',
    detail: 'Latency and provider-reported token usage are tracked per model card with per-model retry.',
  },
  {
    id: 'review',
    number: '03',
    short: 'Cross-Review',
    icon: 'rate_review',
    title: 'Directed N×(N−1) peer evaluation',
    summary:
      'Once independent answers arrive, every model critiques every other model’s answer for strengths, missing information, potential concerns, and factual corrections. Self-review is blocked on the server.',
    metricLabel: 'Coverage',
    metricValue: 'N × (N − 1) reviews',
    detail: 'For 3 models, DualMind generates 6 ordered review pairs—diagonal self-reviews are strictly rejected.',
  },
  {
    id: 'synthesis',
    number: '04',
    short: 'Synthesis',
    icon: 'auto_awesome',
    title: 'Structured synthesis with disagreements preserved',
    summary:
      'An eligible model synthesizes the original answers and peer critiques into one readable Markdown report. Consensus is clearly separated from unresolved disagreements and corrections caught during review.',
    metricLabel: 'Output',
    metricValue: '1 Markdown report',
    detail: 'Saved automatically to your browser’s IndexedDB archive with one-click copy and export.',
  },
];

const CAPABILITIES = [
  {
    icon: 'bolt',
    tag: 'STREAMING',
    title: 'Parallel SSE Isolation',
    desc: 'Independent server-sent event streams per provider with live stop/abort controls, latency timing, and token usage telemetry.',
  },
  {
    icon: 'hub',
    tag: 'PEER REVIEW',
    title: 'Server-Enforced Matrix',
    desc: 'Generates all N×(N−1) ordered review pairs and rejects self-review requests at both orchestration and API validation layers.',
  },
  {
    icon: 'shield',
    tag: 'RESILIENCE',
    title: 'Partial-Failure Recovery',
    desc: 'If one model times out or hits a rate limit, successful answers stay intact. Retry a single model, failed reviews, or synthesis.',
  },
  {
    icon: 'database',
    tag: 'LOCAL FIRST',
    title: 'IndexedDB Archive',
    desc: 'Full debate history persists strictly inside your browser profile. Search, filter by provider, export to Markdown, or purge anytime.',
  },
];

const PROVIDERS_SHOWCASE = [
  {
    dot: 'bg-openai',
    logo: `${import.meta.env.BASE_URL}provider-openai.svg`,
    logoTone: 'mono',
    name: 'OpenAI',
    model: 'gpt-5.5',
    role: 'Structured architecture & concise code generation',
  },
  {
    dot: 'bg-gemini',
    logo: '/provider-gemini.svg',
    logoTone: 'color',
    name: 'Google Gemini',
    model: 'gemini-3.8-flash',
    role: 'Fast parallel streaming & wide context cross-checking',
  },
  {
    dot: 'bg-claude',
    logo: '/provider-anthropic.svg',
    logoTone: 'mono',
    name: 'Anthropic Claude',
    model: 'claude-sonnet-4-6',
    role: 'Edge-case critique & nuanced trade-off synthesis',
  },
];

const FAQS = [
  {
    q: 'Is DualMind AI free to use?',
    a: 'Yes. DualMind AI has no paywall, no subscription plans, and no app account. You bring your own API keys from OpenAI, Google Gemini, or Anthropic and pay only those providers directly for the requests you run.',
  },
  {
    q: 'How are my API keys stored and handled?',
    a: 'Keys are held strictly in your active browser tab’s JavaScript memory. They are never saved to IndexedDB, localStorage, sessionStorage, or the server database, and reloading or closing the tab clears them immediately. During an operation you trigger, only the required key is forwarded to the app server to execute that provider call.',
  },
  {
    q: 'How many model calls does a full debate make?',
    a: 'For N models that all succeed, a run executes N independent answers + N×(N−1) directed peer reviews + 1 synthesis call. For example, 2 models make 5 calls, 3 models make 10 calls, and 4 models make 17 calls. Single-model runs return directly with 1 call and skip review and synthesis.',
  },
  {
    q: 'Where is my comparison history saved?',
    a: 'Completed debates—including partial failures, peer reviews, and final synthesis—are stored locally in your browser’s IndexedDB. Nothing is synced to a remote account. You can export to Markdown or permanently purge history at any time.',
  },
  {
    q: 'Does model agreement guarantee factual correctness?',
    a: 'No. Cross-review surfaces blind spots, missing constraints, and disagreements, but the critiques are still generated by language models. Treat consensus as a signal worth checking, not independent verification.',
  },
];

const PREVIEW_ANSWERS = [
  {
    dot: 'bg-openai',
    logo: `${import.meta.env.BASE_URL}provider-openai.svg`,
    logoTone: 'mono',
    provider: 'OpenAI',
    model: 'gpt-5.5',
    latency: '1.18s',
    text: 'PostgreSQL advisory locks eliminate a separate consensus store when job state already lives in Postgres. Use pg_try_advisory_lock for non-blocking worker claims.',
  },
  {
    dot: 'bg-gemini',
    logo: '/provider-gemini.svg',
    logoTone: 'color',
    provider: 'Google Gemini',
    model: 'gemini-3.8-flash',
    latency: '0.94s',
    text: 'Redlock introduces clock-drift assumptions across five independent Redis nodes. For most SaaS workloads, SELECT ... FOR UPDATE SKIP LOCKED is simpler and safer.',
  },
  {
    dot: 'bg-claude',
    logo: '/model-claude.svg',
    logoTone: 'color',
    provider: 'Anthropic Claude',
    model: 'claude-sonnet-4-6',
    latency: '1.42s',
    text: 'Session-level advisory locks tie lease lifetime to the DB connection—watch out for PgBouncer in transaction mode. Use Redis for high-frequency ephemeral leases.',
  },
];

const MATRIX_MODELS = [
  { id: 'gpt', label: 'OpenAI', dot: 'bg-openai', logo: `${import.meta.env.BASE_URL}provider-openai.svg`, logoTone: 'mono' },
  { id: 'gem', label: 'Gemini', dot: 'bg-gemini', logo: '/provider-gemini.svg', logoTone: 'color' },
  { id: 'cld', label: 'Claude', dot: 'bg-claude', logo: '/provider-anthropic.svg', logoTone: 'mono' },
];

function StageDiagram({ stageId }) {
  if (stageId === 'ask') {
    return (
      <div className="flex flex-col gap-3">
        <div className="rounded-lg border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface p-3.5">
          <p className="font-mono text-[10px] uppercase tracking-wider text-light-quiet dark:text-dark-quiet mb-1.5">
            Prompt payload
          </p>
          <p className="font-mono text-[12px] text-light-text dark:text-dark-text leading-relaxed">
            &ldquo;Zero-downtime migration plan for a 400GB PostgreSQL orders table?&rdquo;
          </p>
        </div>
        <div className="flex items-center justify-center text-light-quiet dark:text-dark-quiet">
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">south</span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {MATRIX_MODELS.map((m) => (
            <div
              key={m.id}
              className="rounded-lg border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface dark:bg-dark-surface px-2.5 py-2 flex items-center justify-center gap-1.5"
            >
              <img src={m.logo} alt="" className={`h-4 w-4 object-contain ${m.logoTone === 'mono' ? 'dark:invert' : ''}`} />
              <span className="font-mono text-[11px] text-light-text-soft dark:text-dark-text-soft">{m.label}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (stageId === 'compare') {
    return (
      <div className="grid grid-cols-3 gap-2.5">
        {[
          { m: MATRIX_MODELS[0], status: 'Done', widths: ['w-full', 'w-5/6', 'w-2/3'] },
          { m: MATRIX_MODELS[1], status: 'SSE', widths: ['w-full', 'w-4/5', 'w-1/2'] },
          { m: MATRIX_MODELS[2], status: 'Done', widths: ['w-full', 'w-full', 'w-3/4'] },
        ].map((col) => (
          <div
            key={col.m.id}
            className="rounded-lg border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface dark:bg-dark-surface p-3 flex flex-col gap-3"
          >
            <div className="flex items-center justify-between gap-1">
              <img src={col.m.logo} alt="" className={`h-4 w-4 object-contain ${col.m.logoTone === 'mono' ? 'dark:invert' : ''}`} />
              <span className="font-mono text-[10px] text-light-muted dark:text-dark-muted">{col.status}</span>
            </div>
            <div className="flex flex-col gap-1.5">
              {col.widths.map((w, idx) => (
                <div key={idx} className={`h-1.5 rounded-full bg-light-border dark:bg-dark-border ${w}`} />
              ))}
            </div>
            <span className="font-mono text-[10px] text-light-quiet dark:text-dark-quiet">Isolated</span>
          </div>
        ))}
      </div>
    );
  }

  if (stageId === 'review') {
    return (
      <div className="flex flex-col gap-2">
        <div className="grid grid-cols-4 gap-1.5 font-mono text-[10px]">
          <div className="text-light-quiet dark:text-dark-quiet flex items-end pb-1">From \ To</div>
          {MATRIX_MODELS.map((col) => (
            <div key={col.id} className="flex items-center justify-center gap-1 pb-1 text-light-muted dark:text-dark-muted">
              <img src={col.logo} alt="" className={`h-3.5 w-3.5 object-contain ${col.logoTone === 'mono' ? 'dark:invert' : ''}`} />
              <span>{col.label}</span>
            </div>
          ))}
          {MATRIX_MODELS.map((row) => (
            <React.Fragment key={row.id}>
              <div className="flex items-center gap-1.5 text-light-muted dark:text-dark-muted pr-1">
                <img src={row.logo} alt="" className={`h-3.5 w-3.5 object-contain ${row.logoTone === 'mono' ? 'dark:invert' : ''}`} />
                <span>{row.label}</span>
              </div>
              {MATRIX_MODELS.map((col) => {
                const isSelf = row.id === col.id;
                return (
                  <div
                    key={`${row.id}-${col.id}`}
                    className={`h-9 rounded-md border flex items-center justify-center ${
                      isSelf
                        ? 'border-dashed border-light-border-subtle dark:border-dark-border-subtle text-light-quiet dark:text-dark-quiet'
                        : 'border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface text-light-text dark:text-dark-text'
                    }`}
                  >
                    {isSelf ? '—' : '✓'}
                  </div>
                );
              })}
            </React.Fragment>
          ))}
        </div>
        <p className="font-mono text-[10px] text-light-quiet dark:text-dark-quiet pt-1">
          Diagonal cells blocked on server (self-review disallowed).
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {[
        { label: 'Unified recommendation', note: 'Expand-and-contract DDL', dot: 'bg-light-good dark:bg-dark-good' },
        { label: 'Corrections caught', note: 'Added lock_timeout = 2s', dot: 'bg-light-warn dark:bg-dark-warn' },
        { label: 'Open disagreements', note: 'Dual-write trigger trade-offs', dot: 'bg-light-text dark:bg-dark-text' },
      ].map((row) => (
        <div
          key={row.label}
          className="rounded-lg border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface dark:bg-dark-surface px-3.5 py-2.5 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className={`w-2 h-2 rounded-full shrink-0 ${row.dot}`} aria-hidden="true" />
            <span className="text-[12px] font-medium text-light-text dark:text-dark-text truncate">{row.label}</span>
          </div>
          <span className="font-mono text-[11px] text-light-muted dark:text-dark-muted shrink-0">{row.note}</span>
        </div>
      ))}
    </div>
  );
}

export default function LandingPage({ theme = 'dark' }) {
  const { t } = useLocale();
  const [activeStageIndex, setActiveStageIndex] = useState(0);
  const [calcModels, setCalcModels] = useState(3);
  const [openFaq, setOpenFaq] = useState(0);

  const isDark = theme === 'dark';
  const activeStage = STAGES[activeStageIndex];
  const calcReviews = calcModels > 1 ? calcModels * (calcModels - 1) : 0;
  const calcSynth = calcModels > 1 ? 1 : 0;
  const calcTotal = calcModels + calcReviews + calcSynth;

  return (
    <div className="flex-1 flex flex-col">
      {/* ================================================================
          HERO — Interactive React Bits <PatternWaves /> backdrop
         ================================================================ */}
      <section className="relative overflow-hidden border-b border-light-border-subtle dark:border-dark-border-subtle bg-light-canvas dark:bg-dark-canvas">
        {/* Interactive WebGL PatternWaves field */}
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <PatternWaves
            preset="silk"
            color={isDark ? '#ffffff' : '#0a0a0a'}
            backgroundColor={isDark ? '#0a0a0a' : '#ffffff'}
            fade="center"
            fadeSize={0.58}
            opacity={isDark ? 0.18 : 0.1}
            interactive
            cursorSize={42}
            cursorStrength={0.28}
            speed={0.2}
          />
          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-light-canvas dark:from-dark-canvas to-transparent" />
        </div>

        <div className="relative z-10 content-max pt-14 pb-16 lg:pt-24 lg:pb-24 flex flex-col items-center">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-4xl mx-auto text-center flex flex-col items-center gap-6"
          >
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-light-border dark:border-dark-border bg-light-canvas/85 dark:bg-dark-canvas/85 backdrop-blur-sm text-[12px] font-medium text-light-text-soft dark:text-dark-text-soft">
              <span className="w-1.5 h-1.5 rounded-full bg-light-good dark:bg-dark-good" aria-hidden="true" />
              Independent answers · Directed review · Browser-local history
            </span>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[68px] font-bold tracking-[-0.045em] text-light-text dark:text-dark-text text-balance leading-[1.02]">
              {t('One question. Three perspectives. A clearer answer.')}
            </h1>

            <p className="text-[16px] sm:text-[18px] max-w-2xl text-light-text-soft dark:text-dark-text-soft leading-relaxed">
              Compare independent responses from OpenAI, Google Gemini, and Anthropic Claude. Let the models critique one another, then bring the evidence and disagreements into one structured synthesis.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <a href="https://github.com/UserAdityaKhawale/DualMind-AI#readme" className="btn-primary !min-h-11 !px-5" target="_blank" rel="noreferrer">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">open_in_new</span>
                <span>{t('Explore on GitHub')}</span>
              </a>
              <a
                href="#how-it-works"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="btn-secondary !min-h-11 !px-5 backdrop-blur-sm"
              >
                <span>{t('See how it works')}</span>
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">south</span>
              </a>
            </div>
            <a
              href="https://github.com/UserAdityaKhawale/DualMind-AI"
              target="_blank"
              rel="noreferrer"
              aria-label="View DualMind AI source code on GitHub"
              title="View source code on GitHub"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-light-border/70 bg-light-surface/70 px-2.5 pr-4 text-[13px] font-medium text-light-text-soft shadow-sm backdrop-blur-md transition-[transform,background-color,box-shadow,color] duration-150 hover:-translate-y-0.5 hover:bg-light-surface-raised hover:text-light-text hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:border-dark-border/70 dark:bg-dark-surface/70 dark:text-dark-text-soft dark:hover:bg-dark-surface-raised dark:hover:text-dark-text dark:focus-visible:ring-dark-primary"
            >
              <span
                className="h-7 w-7 rounded-full bg-white"
                style={{ backgroundImage: `url('${import.meta.env.BASE_URL}github-logo.png')`, backgroundSize: '266.667% auto', backgroundPosition: 'center top', backgroundRepeat: 'no-repeat' }}
                aria-hidden="true"
              >
              </span>
              <span>Check on GitHub</span>
            </a>
          </motion.div>

          {/* Product Preview: 3-column independent answers + synthesis strip */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="mt-14 w-full rounded-2xl border border-light-border/70 bg-light-surface/80 p-3 shadow-2xl shadow-black/10 backdrop-blur-xl dark:border-dark-border/70 dark:bg-dark-surface/80 sm:p-5 flex flex-col gap-4"
            aria-label="Illustrative product preview"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-light-border-subtle dark:border-dark-border-subtle">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                  <span className="w-2.5 h-2.5 rounded-full bg-light-border dark:bg-dark-border" />
                  <span className="w-2.5 h-2.5 rounded-full bg-light-border dark:bg-dark-border" />
                  <span className="w-2.5 h-2.5 rounded-full bg-light-border dark:bg-dark-border" />
                </span>
                <p className="font-mono text-[12px] text-light-text-soft dark:text-dark-text-soft truncate">
                  Prompt: &ldquo;Compare PostgreSQL advisory locks vs Redis Redlock for distributed job scheduling.&rdquo;
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="px-2 py-0.5 rounded-full border border-light-border-subtle dark:border-dark-border-subtle font-mono text-[11px] text-light-muted dark:text-dark-muted">
                  Illustrative
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-light-good/30 dark:border-dark-good/30 text-[11px] font-medium text-light-good dark:text-dark-good">
                  <span className="w-1.5 h-1.5 rounded-full bg-current" aria-hidden="true" />
                  3 Models · 6 Reviews
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
              {PREVIEW_ANSWERS.map((item) => (
                <article key={item.model} className="surface-subtle rounded-xl p-4 flex flex-col gap-3 transition-[transform,box-shadow,border-color] duration-150 hover:-translate-y-0.5 hover:shadow-md">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <img src={item.logo} alt="" className={`h-5 w-5 shrink-0 object-contain ${item.logoTone === 'mono' ? 'dark:invert' : ''}`} />
                      <span className="text-[13px] font-semibold text-light-text dark:text-dark-text truncate">
                        {item.provider}
                      </span>
                      <span className="font-mono text-[11px] text-light-muted dark:text-dark-muted truncate">
                        {item.model}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-light-good dark:text-dark-good tabular-nums shrink-0">
                      {item.latency}
                    </span>
                  </div>
                  <p className="text-[13px] text-light-text-soft dark:text-dark-text-soft leading-relaxed">
                    {item.text}
                  </p>
                </article>
              ))}
            </div>

            <div className="rounded-lg border border-light-border dark:border-dark-border bg-light-surface-raised dark:bg-dark-surface-raised p-4 flex items-start gap-3">
              <span className="material-symbols-outlined text-[18px] text-light-text dark:text-dark-text mt-0.5" aria-hidden="true">
                auto_awesome
              </span>
              <div className="flex flex-col gap-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[13px] font-semibold text-light-text dark:text-dark-text">
                    Final Synthesis · Cross-Reviewed by 3 Models
                  </span>
                  <span className="font-mono text-[11px] text-light-muted dark:text-dark-muted">
                    Correction flagged: PgBouncer transaction pooling
                  </span>
                </div>
                <p className="text-[13px] text-light-text-soft dark:text-dark-text-soft leading-relaxed">
                  Prefer PostgreSQL <code className="font-mono text-[12px]">SKIP LOCKED</code> for durable queues, and avoid session-level advisory locks behind transaction-mode connection poolers.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ================================================================
          HOW IT WORKS — Interactive pipeline stepper + live stage view
         ================================================================ */}
      <section id="how-it-works" className="content-max scroll-mt-24 py-20 lg:py-28 flex flex-col gap-10">
        <motion.div
          {...sectionReveal}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6"
        >
          <div className="max-w-xl flex flex-col gap-2.5">
            <p className="font-mono text-[11px] uppercase tracking-wider text-light-muted dark:text-dark-muted">
              Four-stage pipeline
            </p>
            <h2 className="font-headline text-3xl sm:text-[38px] font-semibold tracking-[-0.02em] text-light-text dark:text-dark-text leading-[1.12]">
              {t('How DualMind AI Works')}
            </h2>
            <p className="text-[15px] text-light-text-soft dark:text-dark-text-soft leading-relaxed">
              Every question passes through four transparent stages designed to expose blind spots before you trust a single model&rsquo;s output.
            </p>
          </div>
          <a href="#comparison" className="btn-secondary self-start md:self-auto">
            <span>Try the pipeline</span>
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_forward</span>
          </a>
        </motion.div>

        {/* Connected hairline stepper */}
        <div className="overflow-hidden rounded-xl border border-light-border-subtle bg-light-surface/70 shadow-sm dark:border-dark-border-subtle dark:bg-dark-surface/70 grid grid-cols-2 lg:grid-cols-4">
          {STAGES.map((stage, idx) => {
            const active = idx === activeStageIndex;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => setActiveStageIndex(idx)}
                aria-pressed={active}
                className={`group relative min-h-28 px-4 py-4 text-left flex flex-col gap-2.5 transition-colors border-light-border-subtle dark:border-dark-border-subtle sm:px-5 sm:py-5 ${
                  idx % 2 === 1 ? 'border-l' : ''
                } ${idx >= 2 ? 'border-t lg:border-t-0 lg:border-l' : ''} ${
                  active
                  ? 'bg-light-surface-raised dark:bg-dark-surface-raised'
                    : 'hover:bg-light-surface-muted dark:hover:bg-dark-surface-muted'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`font-mono text-[11px] tabular-nums ${active ? 'text-light-text dark:text-dark-text' : 'text-light-quiet dark:text-dark-quiet'}`}>
                    STEP {stage.number}
                  </span>
                  <span className={`grid h-8 w-8 place-items-center rounded-lg transition-colors ${active ? 'bg-light-text text-light-surface dark:bg-dark-text dark:text-dark-surface' : 'bg-light-surface-muted text-light-muted dark:bg-dark-surface-muted dark:text-dark-muted'}`} aria-hidden="true">
                    <span className="material-symbols-outlined text-[17px]">{stage.icon}</span>
                  </span>
                </div>
                <span
                  className={`text-[15px] font-semibold tracking-tight ${
                    active ? 'text-light-text dark:text-dark-text' : 'text-light-muted dark:text-dark-muted'
                  }`}
                >
                  {t(stage.short)}
                </span>
                <span className="truncate font-mono text-[10px] text-light-quiet dark:text-dark-quiet">{stage.metricValue}</span>
                {active && (
                  <motion.span
                    layoutId="pipeline-active-bar"
                    transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-light-primary dark:bg-dark-primary"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Active stage detail + live architectural diagram */}
        <div className="surface-card-strong overflow-hidden rounded-2xl shadow-lg shadow-black/5 dark:shadow-black/20">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeStage.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-1 lg:grid-cols-12"
            >
              <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6 border-b lg:border-b-0 lg:border-r border-light-border-subtle dark:border-dark-border-subtle">
                <div className="flex flex-col gap-3">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-light-muted dark:text-dark-muted">
                    Stage {activeStage.number} · {activeStage.short}
                  </span>
                  <h3 className="font-headline text-2xl font-semibold tracking-tight text-light-text dark:text-dark-text leading-snug">
                    {t(activeStage.title)}
                  </h3>
                  <p className="text-[14px] sm:text-[15px] text-light-text-soft dark:text-dark-text-soft leading-relaxed">
                    {activeStage.summary}
                  </p>
                </div>

                <div className="pt-5 border-t border-light-border-subtle dark:border-dark-border-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-light-quiet dark:text-dark-quiet">
                      {activeStage.metricLabel}
                    </p>
                    <p className="font-mono text-[14px] font-medium text-light-text dark:text-dark-text tabular-nums">
                      {activeStage.metricValue}
                    </p>
                  </div>
                  <p className="text-[12px] text-light-muted dark:text-dark-muted max-w-xs sm:text-right leading-relaxed">
                    {activeStage.detail}
                  </p>
                </div>
              </div>

              <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 bg-light-surface-muted dark:bg-dark-surface-muted flex flex-col justify-center">
                <StageDiagram stageId={activeStage.id} />
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="rounded-2xl border border-light-border-subtle bg-light-surface p-5 shadow-sm dark:border-dark-border-subtle dark:bg-dark-surface sm:p-6">
          <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-light-muted dark:text-dark-muted">A little operation math</p>
              <h3 className="mt-1 text-[16px] font-semibold tracking-tight text-light-text dark:text-dark-text sm:text-[18px]">See what a comparison includes.</h3>
            </div>
            <div className="flex flex-col gap-2">
              <span className="font-mono text-[10px] uppercase tracking-wider text-light-muted dark:text-dark-muted">Selected models</span>
              <div className="inline-flex w-fit items-center rounded-lg border border-light-border-subtle bg-light-surface-muted p-1 dark:border-dark-border-subtle dark:bg-dark-surface-muted">
                {[1, 2, 3, 4].map((n) => (
                  <button key={n} type="button" onClick={() => setCalcModels(n)} aria-pressed={calcModels === n} className={`min-w-9 rounded-md px-2.5 py-1.5 font-mono text-[11px] transition-colors ${calcModels === n ? 'bg-light-surface text-light-text shadow-sm dark:bg-dark-surface dark:text-dark-text' : 'text-light-muted hover:text-light-text dark:text-dark-muted dark:hover:text-dark-text'}`}>
                    {n}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3" aria-live="polite" aria-label={`${calcTotal} estimated model calls`}>
            {[
              { label: 'Independent answers', value: calcModels, icon: 'forum' },
              { label: 'Directed reviews', value: calcReviews, icon: 'rate_review' },
              { label: 'Synthesis', value: calcSynth, icon: 'auto_awesome' },
              { label: 'Total calls', value: calcTotal, icon: 'functions', total: true },
            ].map((item) => (
              <div key={item.label} className={`rounded-xl border p-3.5 sm:p-4 ${item.total ? 'border-light-border bg-light-surface-raised dark:border-dark-border dark:bg-dark-surface-raised' : 'border-light-border-subtle bg-light-canvas dark:border-dark-border-subtle dark:bg-dark-canvas'}`}>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="text-[11px] leading-tight text-light-muted dark:text-dark-muted">{item.label}</span>
                  <span className="material-symbols-outlined text-[17px] text-light-quiet dark:text-dark-quiet" aria-hidden="true">{item.icon}</span>
                </div>
                <span className="font-mono text-2xl font-semibold tabular-nums text-light-text dark:text-dark-text">{item.value}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-light-muted dark:text-dark-muted">A single-model run returns its answer directly. Retries and provider connection tests are separate requests and may add provider usage.</p>
        </div>
      </section>

      {/* ================================================================
          FEATURES & SECURITY — Architectural hairline bento matrix
         ================================================================ */}
      <section id="comparison" className="scroll-mt-24 border-y border-light-border-subtle bg-light-surface-muted/35 dark:border-dark-border-subtle dark:bg-dark-surface-muted/20">
        <div className="content-max py-20 lg:py-28 flex flex-col gap-10">
          <motion.div
            {...sectionReveal}
            className="flex flex-col md:flex-row md:items-end justify-between gap-6"
          >
            <div className="max-w-xl flex flex-col gap-2.5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-light-muted dark:text-dark-muted">
                Architecture &amp; security
              </p>
              <h2 className="font-headline text-3xl sm:text-[38px] font-semibold tracking-[-0.02em] text-light-text dark:text-dark-text leading-[1.12]">
                Engineered for rigor, privacy, and control
              </h2>
            </div>
            <a href="#security" className="btn-secondary self-start md:self-auto">
              <span>Read security guide</span>
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_forward</span>
            </a>
          </motion.div>

          {/* Hairline-divided architectural matrix */}
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
            {/* Zero-trust data flow banner */}
            <div className="lg:col-span-12 rounded-2xl border border-light-border-subtle bg-light-surface p-6 shadow-sm dark:border-dark-border-subtle dark:bg-dark-surface sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="max-w-lg flex flex-col gap-2">
                <span className="font-mono text-[11px] uppercase tracking-wider text-light-good dark:text-dark-good">
                  BYOK · Keys stay in tab memory
                </span>
                <h3 className="text-[20px] font-semibold tracking-tight text-light-text dark:text-dark-text">
                  Your API keys never touch a database or disk
                </h3>
                <p className="text-[14px] text-light-text-soft dark:text-dark-text-soft leading-relaxed">
                  Bring your own provider key and pay providers directly for their API usage. DualMind does not require an account or save keys to browser storage.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:gap-3 font-mono text-[12px]">
                {[
                  { label: 'Tab Memory', sub: 'Volatile key' },
                  { label: 'Request', sub: 'Single call' },
                  { label: 'Provider API', sub: 'Your account' },
                ].map((hop, idx) => (
                  <React.Fragment key={hop.label}>
                    {idx > 0 && (
                      <span className="material-symbols-outlined text-[16px] text-light-quiet dark:text-dark-quiet" aria-hidden="true">
                        arrow_forward
                      </span>
                    )}
                    <div className="rounded-lg border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface-muted dark:bg-dark-surface-muted px-3.5 py-2.5 flex flex-col">
                      <span className="text-light-text dark:text-dark-text font-medium">{hop.label}</span>
                      <span className="text-[10px] text-light-muted dark:text-dark-muted">{hop.sub}</span>
                    </div>
                  </React.Fragment>
                ))}
              </div>
            </div>

            {/* 4 crisp engineering capability cells */}
            {CAPABILITIES.map((cap) => (
              <article
                key={cap.title}
                className="lg:col-span-6 rounded-xl border border-light-border-subtle bg-light-surface p-6 shadow-sm transition-[transform,box-shadow] duration-150 hover:-translate-y-0.5 hover:shadow-md dark:border-dark-border-subtle dark:bg-dark-surface sm:p-8 flex flex-col gap-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-light-quiet dark:text-dark-quiet">
                    {cap.tag}
                  </span>
                  <span className="material-symbols-outlined text-[20px] text-light-text dark:text-dark-text" aria-hidden="true">
                    {cap.icon}
                  </span>
                </div>
                <h3 className="text-[17px] font-semibold tracking-tight text-light-text dark:text-dark-text">
                  {cap.title}
                </h3>
                <p className="text-[14px] text-light-text-soft dark:text-dark-text-soft leading-relaxed max-w-lg">
                  {cap.desc}
                </p>
              </article>
            ))}

            {/* 3 supported providers strip */}
            {PROVIDERS_SHOWCASE.map((provider) => (
              <article
                key={provider.name}
                className="lg:col-span-4 bg-light-surface-muted dark:bg-dark-surface-muted border border-light-border-subtle dark:border-dark-border-subtle rounded-lg p-6 flex flex-col gap-2 transition-[transform,box-shadow,border-color] duration-150 hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <img src={provider.logo} alt="" className={`h-6 w-6 shrink-0 object-contain ${provider.logoTone === 'mono' ? 'dark:invert' : ''}`} />
                    <h3 className="text-[14px] font-semibold text-light-text dark:text-dark-text">
                      {provider.name}
                    </h3>
                  </div>
                  <span className="font-mono text-[11px] text-light-muted dark:text-dark-muted">
                    {provider.model}
                  </span>
                </div>
                <p className="text-[13px] text-light-text-soft dark:text-dark-text-soft leading-relaxed">
                  {provider.role}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="security" className="content-max scroll-mt-24 py-16 lg:py-20">
        <motion.div {...sectionReveal} className="relative overflow-hidden rounded-2xl border border-light-border/70 bg-light-surface p-7 shadow-lg shadow-black/5 dark:border-dark-border/70 dark:bg-dark-surface sm:p-10 lg:p-12">
          <div className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full border border-light-border-subtle dark:border-dark-border-subtle" aria-hidden="true" />
          <div className="pointer-events-none absolute -right-2 -top-6 h-36 w-36 rounded-full border border-light-border-subtle dark:border-dark-border-subtle" aria-hidden="true" />
          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl flex flex-col gap-3">
              <p className="font-mono text-[11px] uppercase tracking-wider text-light-muted dark:text-dark-muted">A more deliberate second opinion</p>
              <h2 className="font-headline text-3xl font-semibold tracking-[-0.03em] text-light-text dark:text-dark-text sm:text-4xl">Bring the perspectives together.</h2>
              <p className="max-w-xl text-[14px] leading-relaxed text-light-text-soft dark:text-dark-text-soft sm:text-[15px]">
                Start with one question. Compare where models agree, inspect the critique, and keep unresolved trade-offs visible in the final synthesis.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a href="https://github.com/UserAdityaKhawale/DualMind-AI#readme" className="btn-primary !min-h-11 !px-5" target="_blank" rel="noreferrer">
                <span>{t('Explore on GitHub')}</span>
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_forward</span>
              </a>
              <a href="https://github.com/UserAdityaKhawale/DualMind-AI#readme" className="btn-secondary !min-h-11 !px-5" target="_blank" rel="noreferrer">Read the guide</a>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ================================================================
          FAQ — Two-column editorial hairline accordion
         ================================================================ */}
      <section id="faq" className="scroll-mt-24 border-t border-light-border-subtle bg-light-surface-muted/20 dark:border-dark-border-subtle dark:bg-dark-surface-muted/10">
        <div className="content-max py-20 lg:py-28 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <motion.div {...sectionReveal} className="lg:col-span-4 flex flex-col gap-4 lg:sticky lg:top-24">
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-light-border-subtle bg-light-surface px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-light-muted dark:border-dark-border-subtle dark:bg-dark-surface dark:text-dark-muted">
              <span className="material-symbols-outlined text-[14px]" aria-hidden="true">help</span>
              {t('Quick answers')}
            </span>
            <h2 className="font-headline text-3xl sm:text-[34px] font-semibold tracking-[-0.02em] text-light-text dark:text-dark-text leading-[1.15]">
              {t('Frequently Asked Questions')}
            </h2>
            <p className="text-[14px] text-light-text-soft dark:text-dark-text-soft leading-relaxed">
              No DualMind account or subscription is required. Provider API usage may still be billed by the provider you choose.
            </p>
            <div className="rounded-xl border border-light-border-subtle bg-light-surface p-4 dark:border-dark-border-subtle dark:bg-dark-surface">
              <p className="font-mono text-[10px] uppercase tracking-wider text-light-muted dark:text-dark-muted">Inside this section</p>
              <p className="mt-1 text-[12px] leading-relaxed text-light-text-soft dark:text-dark-text-soft">Billing, key handling, model-call counts, local history, and answer reliability.</p>
            </div>
            <a
              href="https://github.com/UserAdityaKhawale/DualMind-AI#readme"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-light-text dark:text-dark-text hover:underline self-start pt-1"
            >
              <span>Read the full documentation</span>
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">arrow_forward</span>
            </a>
          </motion.div>

          <div className="lg:col-span-8 flex flex-col gap-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className={`overflow-hidden rounded-xl border shadow-sm transition-[border-color,background-color,box-shadow] duration-150 ${isOpen ? 'border-light-border bg-light-surface-raised shadow-md dark:border-dark-border dark:bg-dark-surface-raised' : 'border-light-border-subtle bg-light-surface dark:border-dark-border-subtle dark:bg-dark-surface'}`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="w-full min-h-14 px-4 py-4 sm:px-5 sm:py-5 flex items-center justify-between gap-6 text-left group"
                  >
                    <div className="flex items-baseline gap-4 min-w-0">
                      <span className={`grid h-8 w-9 shrink-0 place-items-center rounded-lg border font-mono text-[11px] tabular-nums transition-colors ${isOpen ? 'border-light-border bg-light-surface text-light-text dark:border-dark-border dark:bg-dark-surface dark:text-dark-text' : 'border-light-border-subtle bg-light-surface-muted text-light-quiet dark:border-dark-border-subtle dark:bg-dark-surface-muted dark:text-dark-quiet'}`}>
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="text-[15px] sm:text-[16px] font-medium text-light-text dark:text-dark-text group-hover:opacity-80 transition-opacity leading-snug">
                        {t(item.q)}
                      </span>
                    </div>
                    <span
                      className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border border-light-border-subtle text-light-muted transition-[transform,color,background-color] duration-200 dark:border-dark-border-subtle dark:text-dark-muted ${isOpen ? 'rotate-45 bg-light-surface text-light-text dark:bg-dark-surface dark:text-dark-text' : 'bg-transparent'}`}
                      aria-hidden="true"
                    >
                      <span className="material-symbols-outlined text-[18px]">add</span>
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key="content"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="px-4 pb-5 sm:px-5 sm:pb-6">
                          <div className="mb-4 h-px bg-light-border-subtle dark:bg-dark-border-subtle" />
                          <p className="pl-12 text-[13px] leading-relaxed text-light-text-soft dark:text-dark-text-soft sm:pl-14">{item.a}</p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
