import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import SiteHeader from './SiteHeader.jsx';
import SiteFooter from './SiteFooter.jsx';
import { PROVIDERS, FALLBACK_MODELS } from './constants.js';
import { sectionReveal } from './views/SharedUI.jsx';

const GUIDE_SECTIONS = [
  ['providers', 'Supported models'],
  ['workflow', 'How a comparison works'],
  ['privacy', 'Keys and privacy'],
  ['quick-start', 'Run your first comparison'],
  ['costs', 'Usage and costs'],
  ['troubleshooting', 'Troubleshooting'],
];

const STEPS = [
  {
    number: '01', icon: 'tune', title: 'Choose the models',
    body: 'Open the workspace and select the models you want to ask. Every selected model receives the same original prompt. Add a valid API key for each provider you choose.',
    note: 'The current registry supports OpenAI, Google Gemini, and Anthropic Claude.',
  },
  {
    number: '02', icon: 'edit_note', title: 'Write one clear prompt',
    body: 'State the goal, relevant context, constraints, and the shape of the answer you need. Avoid including secrets or personal data unless the provider is an appropriate destination for them.',
    note: 'A connection test is optional and sends a real small request to that provider.',
  },
  {
    number: '03', icon: 'stream', title: 'Compare independent answers',
    body: 'Responses stream separately as they arrive. One provider timeout or rate limit does not erase successful answers from the others. Review the content, status, latency, and usage shown on each card.',
    note: 'Initial answers are generated without seeing one another.',
  },
  {
    number: '04', icon: 'rate_review', title: 'Read the cross-review',
    body: 'Each successful answer can be evaluated by the other selected models. Reviewers look for missing assumptions, useful evidence, contradictions, and areas that need another check.',
    note: 'Self-review is excluded. N successful models create N × (N − 1) directed review pairs.',
  },
  {
    number: '05', icon: 'auto_awesome', title: 'Inspect the synthesis',
    body: 'The synthesis brings together useful conclusions, corrections, and unresolved differences. It is a reading aid that helps you compare the reasoning; it does not verify the claims independently.',
    note: 'If synthesis fails, successful answers and completed reviews remain available.',
  },
];

const DATA_FLOW = [
  { number: '01', title: 'Your browser tab', body: 'Provider keys are held in active page memory. The app does not write them to localStorage, sessionStorage, or IndexedDB.' },
  { number: '02', title: 'DualMind API', body: 'For an operation you trigger, the browser sends the selected key and required request data to the app server. The server uses that key for the requested provider call.' },
  { number: '03', title: 'Provider service', body: 'The chosen provider receives the request and handles it under the account, terms, privacy rules, quotas, and billing associated with your key.' },
];

const TROUBLESHOOTING = [
  ['A model is unavailable or rejects my key', 'Check that the key belongs to the provider shown on that model card and that API access is enabled for the account. A chat subscription does not necessarily include developer API access.'],
  ['One response timed out or was rate limited', 'Inspect the status on that model card. Other successful results remain usable. Wait for the provider limit to clear, then retry only the failed model or review when the workspace offers that action.'],
  ['My history is missing', 'History belongs to the browser profile and device that created it. Check that you are using the same profile and have not cleared site data. Private browsing or storage restrictions can prevent it from persisting.'],
  ['I cannot open the website locally', 'Start both the Express API and Vite client from the project root with npm.cmd run dev. Read the terminal output for the actual client URL if a port is already occupied.'],
];

export default function HowToUse({ theme = 'dark', onToggleTheme, onOpenMenu }) {
  const [openTroubleshooting, setOpenTroubleshooting] = useState(0);

  useEffect(() => {
    document.title = 'Guide & Privacy — DualMind AI';
    const description = document.querySelector('meta[name="description"]');
    if (description) {
      description.setAttribute('content', 'A practical guide to comparing AI models with DualMind AI, including cross-review, API keys, local history, usage, and privacy.');
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-light-canvas dark:bg-dark-canvas text-light-text dark:text-dark-text font-body">
      <SiteHeader theme={theme} onToggleTheme={onToggleTheme} currentPath="/how-to-use" onOpenMenu={onOpenMenu} />
      <main className="content-max flex-1 max-w-6xl py-10 sm:py-14 lg:py-20">
        <motion.section {...sectionReveal} className="relative overflow-hidden rounded-2xl border border-light-border/70 bg-light-surface/75 p-6 shadow-lg shadow-black/5 backdrop-blur-xl dark:border-dark-border/70 dark:bg-dark-surface/75 sm:p-9 lg:p-12">
          <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full border border-light-border-subtle dark:border-dark-border-subtle" aria-hidden="true" />
          <div className="pointer-events-none absolute -right-4 -top-12 h-48 w-48 rounded-full border border-light-border-subtle dark:border-dark-border-subtle" aria-hidden="true" />
          <div className="relative max-w-3xl flex flex-col gap-5">
            <span className="inline-flex self-start items-center gap-2 rounded-full border border-light-border-subtle bg-light-surface-muted px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-light-muted dark:border-dark-border-subtle dark:bg-dark-surface-muted dark:text-dark-muted">
              Product guide · Privacy · Workflow
            </span>
            <h1 className="font-display text-4xl font-bold leading-[1.04] tracking-[-0.045em] text-light-text dark:text-dark-text sm:text-5xl lg:text-[56px]">
              Make every model answer easier to inspect.
            </h1>
            <p className="max-w-2xl text-[15px] leading-relaxed text-light-text-soft dark:text-dark-text-soft sm:text-[17px]">
              Learn how to run a comparison, what cross-review adds, where your keys and history live, and how to read the limits of an AI-generated consensus.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <a href="/debate" className="btn-primary !min-h-11 !px-5">
                <span>Open the workspace</span>
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_forward</span>
              </a>
              <a href="#quick-start" className="btn-secondary !min-h-11 !px-5">Start with the quick guide</a>
            </div>
          </div>
        </motion.section>

        <nav aria-label="Guide contents" className="my-8 flex gap-2 overflow-x-auto pb-2">
          {GUIDE_SECTIONS.map(([id, label]) => (
            <a key={id} href={`#${id}`} className="shrink-0 rounded-full border border-light-border-subtle bg-light-surface/70 px-3.5 py-2 text-[12px] font-medium text-light-text-soft transition-colors hover:bg-light-surface-raised hover:text-light-text dark:border-dark-border-subtle dark:bg-dark-surface/70 dark:text-dark-text-soft dark:hover:bg-dark-surface-raised dark:hover:text-dark-text">
              {label}
            </a>
          ))}
        </nav>

        <section id="providers" className="scroll-mt-24 py-10 sm:py-12">
          <div className="mb-6 flex flex-col gap-2">
            <p className="font-mono text-[11px] uppercase tracking-wider text-light-muted dark:text-dark-muted">Supported providers</p>
            <h2 className="font-headline text-2xl font-semibold tracking-tight text-light-text dark:text-dark-text sm:text-3xl">Choose a perspective for the question.</h2>
            <p className="max-w-2xl text-[14px] leading-relaxed text-light-text-soft dark:text-dark-text-soft">The model registry is maintained by the project. Each provider has its own key, API access, model limits, terms, and billing.</p>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {PROVIDERS.map((provider) => {
              const model = FALLBACK_MODELS.find((item) => item.provider === provider.id);
              return (
                <article key={provider.id} className="surface-card group rounded-xl p-5 transition-[transform,box-shadow] duration-150 hover:-translate-y-0.5 hover:shadow-md sm:p-6">
                  <div className="mb-5 flex items-center gap-3">
                    <span className="grid h-11 w-11 place-items-center rounded-xl border border-light-border-subtle bg-light-surface-muted dark:border-dark-border-subtle dark:bg-dark-surface-muted">
                      <img src={provider.logo} alt="" className={`h-6 w-6 object-contain ${provider.monochromeLogo ? 'dark:invert' : ''}`} />
                    </span>
                    <div>
                      <h3 className="text-[15px] font-semibold text-light-text dark:text-dark-text">{provider.name}</h3>
                      <p className="font-mono text-[11px] text-light-muted dark:text-dark-muted">Provider API</p>
                    </div>
                    <span className={`ml-auto h-2.5 w-2.5 rounded-full ${provider.color}`} aria-hidden="true" />
                  </div>
                  <p className="mb-1 text-[11px] font-medium uppercase tracking-wider text-light-muted dark:text-dark-muted">Current model</p>
                  <p className="font-mono text-[13px] text-light-text dark:text-dark-text">{model?.name ?? 'See workspace'}</p>
                  <p className="mt-3 text-[12px] leading-relaxed text-light-muted dark:text-dark-muted">{provider.label} is entered in the workspace or Settings when you are ready to use this provider.</p>
                </article>
              );
            })}
          </div>
        </section>

        <section id="workflow" className="scroll-mt-24 border-t border-light-border-subtle py-12 dark:border-dark-border-subtle sm:py-16">
          <div className="mb-7 max-w-2xl flex flex-col gap-2.5">
            <p className="font-mono text-[11px] uppercase tracking-wider text-light-muted dark:text-dark-muted">The comparison pipeline</p>
            <h2 className="font-headline text-2xl font-semibold tracking-tight text-light-text dark:text-dark-text sm:text-3xl">From one prompt to a reviewed synthesis.</h2>
            <p className="text-[14px] leading-relaxed text-light-text-soft dark:text-dark-text-soft">Answers are gathered independently before peer review starts. This separation lets you see what each model concluded on its own.</p>
          </div>
          <ol className="grid list-none grid-cols-1 gap-3 p-0 md:grid-cols-2">
            {STEPS.map((step) => (
              <li key={step.number} className="surface-card rounded-xl p-5 sm:p-6">
                <div className="mb-4 flex items-center justify-between">
                  <span className="font-mono text-[12px] tabular-nums text-light-muted dark:text-dark-muted">{step.number} / 05</span>
                  <span className="grid h-9 w-9 place-items-center rounded-lg bg-light-surface-muted text-light-text-soft dark:bg-dark-surface-muted dark:text-dark-text-soft" aria-hidden="true">
                    <span className="material-symbols-outlined text-[19px]">{step.icon}</span>
                  </span>
                </div>
                <h3 className="mb-2 text-[16px] font-semibold text-light-text dark:text-dark-text">{step.title}</h3>
                <p className="text-[13px] leading-relaxed text-light-text-soft dark:text-dark-text-soft">{step.body}</p>
                <p className="mt-4 border-t border-light-border-subtle pt-3 text-[11px] leading-relaxed text-light-muted dark:border-dark-border-subtle dark:text-dark-muted">{step.note}</p>
              </li>
            ))}
            <li className="rounded-xl border border-light-border-subtle bg-light-surface-muted p-5 dark:border-dark-border-subtle dark:bg-dark-surface-muted sm:p-6">
              <p className="mb-2 font-mono text-[11px] uppercase tracking-wider text-light-muted dark:text-dark-muted">Review count example</p>
              <h3 className="mb-3 text-[16px] font-semibold text-light-text dark:text-dark-text">Three models make six review pairs.</h3>
              <p className="text-[13px] leading-relaxed text-light-text-soft dark:text-dark-text-soft">For N selected successful models, the complete run is N answers + N × (N − 1) directed reviews + one synthesis attempt. Three models therefore produce 3 answers + 6 reviews + 1 synthesis = 10 operations.</p>
            </li>
          </ol>
        </section>

        <section id="privacy" className="scroll-mt-24 border-t border-light-border-subtle py-12 dark:border-dark-border-subtle sm:py-16">
          <div className="mb-6 max-w-2xl flex flex-col gap-2.5">
            <p className="font-mono text-[11px] uppercase tracking-wider text-light-muted dark:text-dark-muted">Key handling and data boundaries</p>
            <h2 className="font-headline text-2xl font-semibold tracking-tight text-light-text dark:text-dark-text sm:text-3xl">Know what leaves the tab.</h2>
            <p className="text-[14px] leading-relaxed text-light-text-soft dark:text-dark-text-soft">DualMind has no user account or cloud history sync in its current workflow. Provider requests still go to the selected provider through the app API.</p>
          </div>
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
            {DATA_FLOW.map((item) => (
              <article key={item.number} className="surface-card rounded-xl p-5 sm:p-6">
                <span className="mb-4 inline-flex rounded-md border border-light-border-subtle px-2 py-1 font-mono text-[11px] tabular-nums text-light-muted dark:border-dark-border-subtle dark:text-dark-muted">{item.number}</span>
                <h3 className="mb-2 text-[15px] font-semibold text-light-text dark:text-dark-text">{item.title}</h3>
                <p className="text-[13px] leading-relaxed text-light-text-soft dark:text-dark-text-soft">{item.body}</p>
              </article>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
            <article className="rounded-xl border border-light-border-subtle bg-light-surface-muted p-5 dark:border-dark-border-subtle dark:bg-dark-surface-muted">
              <h3 className="mb-2 text-[14px] font-semibold text-light-text dark:text-dark-text">Keys</h3>
              <p className="text-[13px] leading-relaxed text-light-text-soft dark:text-dark-text-soft">Keys stay in active tab memory and are cleared when the page reloads or closes. They are not saved with debate history. Browser memory is not a hardware vault; use a trusted device and HTTPS for remote deployments.</p>
            </article>
            <article className="rounded-xl border border-light-border-subtle bg-light-surface-muted p-5 dark:border-dark-border-subtle dark:bg-dark-surface-muted">
              <h3 className="mb-2 text-[14px] font-semibold text-light-text dark:text-dark-text">History</h3>
              <p className="text-[13px] leading-relaxed text-light-text-soft dark:text-dark-text-soft">Prompts, answers, reviews, and synthesis are stored in this browser profile’s IndexedDB. They are not synced to the app server. Exported Markdown files are ordinary files and may contain the original prompt and model output.</p>
            </article>
          </div>
        </section>

        <section id="quick-start" className="scroll-mt-24 border-t border-light-border-subtle py-12 dark:border-dark-border-subtle sm:py-16">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12">
            <div className="flex flex-col gap-3">
              <p className="font-mono text-[11px] uppercase tracking-wider text-light-muted dark:text-dark-muted">Quick start</p>
              <h2 className="font-headline text-2xl font-semibold tracking-tight text-light-text dark:text-dark-text sm:text-3xl">Your first comparison.</h2>
              <p className="text-[14px] leading-relaxed text-light-text-soft dark:text-dark-text-soft">A clear question and the right provider keys are enough to get started. You can begin with one model and add another perspective when useful.</p>
              <a href="/settings" className="inline-flex items-center gap-1.5 self-start pt-1 text-[13px] font-medium text-light-text hover:underline dark:text-dark-text">
                <span>Open Settings and Keys</span><span className="material-symbols-outlined text-[15px]" aria-hidden="true">arrow_forward</span>
              </a>
            </div>
            <div className="surface-card rounded-xl p-5 sm:p-6">
              <ol className="m-0 flex list-none flex-col gap-4 p-0">
                {[
                  ['Add a key', 'Open Settings or the workspace and enter the key for the provider you plan to use.'],
                  ['Select models', 'Choose one or more supported models. Only models with usable keys can make provider calls.'],
                  ['Ask a focused question', 'Include context, constraints, and what a useful answer should contain.'],
                  ['Compare the stages', 'Read each answer, inspect critiques and statuses, then check the synthesis for caveats.'],
                  ['Keep or export the result', 'History is stored locally. Reopen it later or export Markdown if you want a separate copy.'],
                ].map(([title, body], index) => (
                  <li key={title} className="flex gap-3">
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-light-border-subtle font-mono text-[10px] tabular-nums text-light-muted dark:border-dark-border-subtle dark:text-dark-muted">{String(index + 1).padStart(2, '0')}</span>
                    <div>
                      <h3 className="mb-0.5 text-[13px] font-semibold text-light-text dark:text-dark-text">{title}</h3>
                      <p className="text-[12px] leading-relaxed text-light-text-soft dark:text-dark-text-soft">{body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section id="costs" className="scroll-mt-24 border-t border-light-border-subtle py-12 dark:border-dark-border-subtle sm:py-16">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <article className="surface-card rounded-xl p-6 sm:p-7">
              <span className="material-symbols-outlined mb-4 text-[22px] text-light-text dark:text-dark-text" aria-hidden="true">receipt_long</span>
              <h2 className="mb-2 text-[17px] font-semibold text-light-text dark:text-dark-text">Understand provider usage</h2>
              <p className="text-[13px] leading-relaxed text-light-text-soft dark:text-dark-text-soft">DualMind does not charge for model inference or estimate a money amount. Your provider may bill for answers, cross-reviews, synthesis attempts, connection tests, and retries. Check current provider pricing, quotas, and account access before running large prompts or many models.</p>
            </article>
            <article className="surface-card rounded-xl p-6 sm:p-7">
              <span className="material-symbols-outlined mb-4 text-[22px] text-light-text dark:text-dark-text" aria-hidden="true">fact_check</span>
              <h2 className="mb-2 text-[17px] font-semibold text-light-text dark:text-dark-text">Treat agreement as a signal</h2>
              <p className="text-[13px] leading-relaxed text-light-text-soft dark:text-dark-text-soft">Different models can repeat the same error, inherit similar blind spots, or produce convincing but unsupported explanations. Use cross-review to find questions worth checking, then verify important facts with independent, reliable sources.</p>
            </article>
          </div>
        </section>

        <section id="troubleshooting" className="scroll-mt-24 border-t border-light-border-subtle py-12 dark:border-dark-border-subtle sm:py-16">
          <div className="mb-5 flex flex-col gap-2">
            <p className="font-mono text-[11px] uppercase tracking-wider text-light-muted dark:text-dark-muted">Help</p>
            <h2 className="font-headline text-2xl font-semibold tracking-tight text-light-text dark:text-dark-text sm:text-3xl">Troubleshooting.</h2>
          </div>
          <div className="overflow-hidden rounded-xl border border-light-border-subtle bg-light-surface dark:border-dark-border-subtle dark:bg-dark-surface">
            {TROUBLESHOOTING.map(([question, answer], index) => {
              const open = index === openTroubleshooting;
              return (
                <div key={question} className="border-b border-light-border-subtle last:border-0 dark:border-dark-border-subtle">
                  <button type="button" aria-expanded={open} onClick={() => setOpenTroubleshooting(open ? -1 : index)} className="flex min-h-12 w-full items-center justify-between gap-4 px-4 py-4 text-left sm:px-5">
                    <span className="text-[13px] font-medium text-light-text dark:text-dark-text">{question}</span>
                    <span className={`material-symbols-outlined shrink-0 text-[18px] text-light-muted transition-transform dark:text-dark-muted ${open ? 'rotate-45' : ''}`} aria-hidden="true">add</span>
                  </button>
                  {open && <p className="max-w-3xl px-4 pb-5 text-[13px] leading-relaxed text-light-text-soft dark:text-dark-text-soft sm:px-5">{answer}</p>}
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-2xl border border-light-border/70 bg-light-surface-muted p-6 dark:border-dark-border/70 dark:bg-dark-surface-muted sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-light-muted dark:text-dark-muted">Ready to compare?</p>
              <h2 className="mt-1 text-[20px] font-semibold tracking-tight text-light-text dark:text-dark-text">Keep the reasoning visible.</h2>
            </div>
            <a href="/debate" className="btn-primary !min-h-11 !px-5"><span>Open workspace</span><span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_forward</span></a>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
