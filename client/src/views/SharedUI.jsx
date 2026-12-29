import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { PROVIDERS } from '../constants.js';
import { useLocale } from '../i18n.jsx';

export function ProviderDot({ provider, size = 'sm' }) {
  const item = PROVIDERS.find((p) => p.id === provider);
  const dim = size === 'md' ? 'h-5 w-5' : 'h-4 w-4';
  if (!item) return <span className="h-2 w-2 rounded-full shrink-0 bg-light-quiet dark:bg-dark-quiet" aria-hidden="true" />;
  return (
    <span className={`relative inline-flex ${dim} shrink-0 items-center justify-center rounded-md border border-light-border-subtle bg-light-surface dark:border-dark-border-subtle dark:bg-dark-surface`} aria-hidden="true">
      <img src={item.logo} alt="" className={`h-[72%] w-[72%] object-contain ${item.monochromeLogo ? 'dark:invert' : ''}`} />
      <span className={`absolute -bottom-0.5 -right-0.5 h-1.5 w-1.5 rounded-full ring-1 ring-light-surface dark:ring-dark-surface ${item.color}`} />
    </span>
  );
}

export function StatusPill({ status, kind = 'response', error, className = '' }) {
  const { t } = useLocale();
  const limited = /rate.?limit|429|too many requests/i.test(`${error?.code ?? ''} ${error?.message ?? ''}`);
  const resolved = limited
    ? 'rate-limited'
    : status === 'pending' && kind === 'review'
      ? 'pending-review'
      : status === 'pending' && kind === 'synthesis'
        ? 'synthesizing'
        : status === 'pending'
          ? 'streaming'
          : status === 'aborted'
            ? 'aborted'
            : status;

  const label = {
    queued: 'Queued',
    'pending-review': 'Reviewing',
    streaming: 'Streaming',
    synthesizing: 'Synthesizing',
    success: kind === 'synthesis' ? 'Synthesis Ready' : 'Completed',
    error: 'Failed',
    timeout: 'Timed Out',
    aborted: 'Stopped',
    'rate-limited': 'Rate Limited',
    skipped: 'Skipped',
  }[resolved] ?? 'Waiting';

  const tone = {
    success: 'border-light-good/30 dark:border-dark-good/30 text-light-good dark:text-dark-good bg-light-good/8 dark:bg-dark-good/10',
    streaming: 'border-light-border dark:border-dark-border text-light-text dark:text-dark-text bg-light-surface-raised dark:bg-dark-surface-raised',
    'pending-review': 'border-light-border dark:border-dark-border text-light-text dark:text-dark-text bg-light-surface-raised dark:bg-dark-surface-raised',
    synthesizing: 'border-light-border dark:border-dark-border text-light-text dark:text-dark-text bg-light-surface-raised dark:bg-dark-surface-raised',
    error: 'border-light-danger/35 dark:border-dark-danger/35 text-light-danger dark:text-dark-danger bg-light-danger/8 dark:bg-dark-danger/10',
    timeout: 'border-light-danger/35 dark:border-dark-danger/35 text-light-danger dark:text-dark-danger bg-light-danger/8 dark:bg-dark-danger/10',
    'rate-limited': 'border-light-danger/35 dark:border-dark-danger/35 text-light-danger dark:text-dark-danger bg-light-danger/8 dark:bg-dark-danger/10',
    aborted: 'border-light-warn/35 dark:border-dark-warn/35 text-light-warn dark:text-dark-warn bg-light-warn/8 dark:bg-dark-warn/10',
  }[resolved] ?? 'border-light-border-subtle dark:border-dark-border-subtle text-light-muted dark:text-dark-muted bg-light-surface-muted dark:bg-dark-surface-muted';

  const isActive = resolved === 'streaming' || resolved === 'pending-review' || resolved === 'synthesizing';

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-medium whitespace-nowrap ${tone} ${className}`}
      role="status"
    >
      <span
        className={`w-1.5 h-1.5 rounded-full bg-current ${isActive ? 'animate-[pulse-soft_1.2s_ease-in-out_infinite]' : ''}`}
        aria-hidden="true"
      />
      {t(label)}
    </span>
  );
}

export function UsageMetrics({ usage, durationMs }) {
  if (!usage && durationMs == null) return null;
  const items = [];
  if (durationMs != null) items.push(`${(durationMs / 1000).toFixed(2)}s`);
  if (usage?.inputTokens != null) items.push(`${usage.inputTokens.toLocaleString()} in`);
  if (usage?.outputTokens != null) items.push(`${usage.outputTokens.toLocaleString()} out`);
  if (!items.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-light-muted dark:text-dark-muted tabular-nums">
      {items.map((item, i) => (
        <React.Fragment key={item}>
          {i > 0 && <span aria-hidden="true" className="text-light-quiet dark:text-dark-quiet">·</span>}
          <span>{item}</span>
        </React.Fragment>
      ))}
    </div>
  );
}

export function PageHeader({ eyebrow, title, description, actions, badge }) {
  return (
    <header className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
      <div className="flex flex-col gap-1 min-w-0">
        {eyebrow && (
          <p className="font-mono text-[11px] uppercase tracking-wider text-light-muted dark:text-dark-muted">
            {eyebrow}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="font-headline text-2xl sm:text-[28px] font-semibold tracking-tight text-light-text dark:text-dark-text leading-tight">
            {title}
          </h1>
          {badge}
        </div>
        {description && (
          <p className="text-[14px] text-light-text-soft dark:text-dark-text-soft leading-relaxed max-w-2xl">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
    </header>
  );
}

export function AnimatedCounter({ value }) {
  const [display, setDisplay] = useState(value);
  useEffect(() => {
    const prefersReduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || display === value) {
      setDisplay(value);
      return;
    }
    const start = display;
    const diff = value - start;
    const duration = 380;
    const started = performance.now();
    let frame = 0;
    const tick = (now) => {
      const progress = Math.min(1, (now - started) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(start + diff * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return <span className="tabular-nums">{display}</span>;
}

/* Safe, zero-XSS inline markdown renderer (no dangerouslySetInnerHTML) */
function renderInline(text) {
  const parts = [];
  const pattern = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match;
  let key = 0;
  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) parts.push(text.slice(lastIndex, match.index));
    const token = match[0];
    if (token.startsWith('`') && token.endsWith('`')) {
      parts.push(
        <code
          key={key++}
          className="px-1.5 py-0.5 rounded bg-light-surface-raised dark:bg-dark-surface-raised border border-light-border-subtle dark:border-dark-border-subtle font-mono text-[12px] text-light-text dark:text-dark-text"
        >
          {token.slice(1, -1)}
        </code>,
      );
    } else if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(
        <strong key={key++} className="font-semibold text-light-text dark:text-dark-text">
          {token.slice(2, -2)}
        </strong>,
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      parts.push(<em key={key++}>{token.slice(1, -1)}</em>);
    }
    lastIndex = pattern.lastIndex;
  }
  if (lastIndex < text.length) parts.push(text.slice(lastIndex));
  return parts;
}

export function SafeMarkdown({ content }) {
  if (!content) return null;
  const blocks = [];
  const lines = String(content).replace(/\r\n/g, '\n').split('\n');
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block
    if (line.trim().startsWith('```')) {
      const codeLines = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing fence
      blocks.push(
        <pre
          key={blocks.length}
          className="overflow-x-auto rounded-lg border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface-muted dark:bg-dark-surface-muted p-3.5 font-mono text-[12px] leading-relaxed text-light-text dark:text-dark-text"
        >
          <code>{codeLines.join('\n')}</code>
        </pre>,
      );
      continue;
    }

    // Blank line
    if (!line.trim()) {
      i++;
      continue;
    }

    // Heading
    const heading = line.match(/^(#{1,4})\s+(.*)$/);
    if (heading) {
      const level = heading[1].length;
      const cls =
        level === 1
          ? 'text-lg font-semibold text-light-text dark:text-dark-text pt-1'
          : level === 2
            ? 'text-[15px] font-semibold text-light-text dark:text-dark-text pt-1'
            : 'text-[14px] font-semibold text-light-text dark:text-dark-text';
      blocks.push(<h4 key={blocks.length} className={cls}>{renderInline(heading[2])}</h4>);
      i++;
      continue;
    }

    // Unordered list
    if (/^\s*[-*]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*]\s+/, ''));
        i++;
      }
      blocks.push(
        <ul key={blocks.length} className="list-disc pl-5 space-y-1 text-[14px] text-light-text-soft dark:text-dark-text-soft leading-relaxed">
          {items.map((item, idx) => <li key={idx}>{renderInline(item)}</li>)}
        </ul>,
      );
      continue;
    }

    // Ordered list
    if (/^\s*\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+\.\s+/, ''));
        i++;
      }
      blocks.push(
        <ol key={blocks.length} className="list-decimal pl-5 space-y-1 text-[14px] text-light-text-soft dark:text-dark-text-soft leading-relaxed">
          {items.map((item, idx) => <li key={idx}>{renderInline(item)}</li>)}
        </ol>,
      );
      continue;
    }

    // Paragraph (collect consecutive plain lines)
    const para = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trim().startsWith('```') &&
      !/^(#{1,4})\s+/.test(lines[i]) &&
      !/^\s*[-*]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i])
    ) {
      para.push(lines[i]);
      i++;
    }
    blocks.push(
      <p key={blocks.length} className="text-[14px] text-light-text-soft dark:text-dark-text-soft leading-relaxed">
        {renderInline(para.join(' '))}
      </p>,
    );
  }

  return <div className="flex flex-col gap-3">{blocks}</div>;
}

export function CopyButton({ text, label = 'Copy', className = '' }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      disabled={!text}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[12px] font-medium border border-light-border-subtle dark:border-dark-border-subtle text-light-muted dark:text-dark-muted hover:text-light-text dark:hover:text-dark-text hover:bg-light-surface-raised dark:hover:bg-dark-surface-raised disabled:opacity-40 transition-colors ${className}`}
    >
      <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
        {copied ? 'check' : 'content_copy'}
      </span>
      <span>{copied ? 'Copied' : label}</span>
    </button>
  );
}

export const sectionReveal = {
  initial: { opacity: 0, y: 14 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] },
};

export function RouteTransition({ routeKey, children }) {
  return (
    <motion.div
      key={routeKey}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className="flex-1 flex flex-col min-w-0"
    >
      {children}
    </motion.div>
  );
}
