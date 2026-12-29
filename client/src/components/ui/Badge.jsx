import React from 'react';

const VARIANTS = {
  success: { bgClass: 'status-success' },
  pending: { bgClass: 'status-pending' },
  error: { bgClass: 'status-error' },
  warn: { bgClass: 'status-pending' },
};

export function Badge({ children, variant = 'pending', className = '', ...props }) {
  const variantData = VARIANTS[variant] || VARIANTS.pending;
  return (
    <span className={`badge ${variantData.bgClass} ${className}`.trim()} {...props}>
      {children}
    </span>
  );
}

export function StatusPill({ status, kind = 'response', error, className = '', ...props }) {
  const limited = error ? /rate.?limit|429|too many requests/i.test(`${error.code ?? ''} ${error.message ?? ''}`) : false;
  const resolved = limited
    ? 'rate-limited'
    : status === 'pending' && kind === 'review'
      ? 'pending-review'
      : status === 'pending' && kind === 'synthesis'
        ? 'synthesizing'
        : status === 'pending'
          ? 'streaming'
          : status;
  const label = {
    queued: 'Queued',
    'pending-review': 'Pending Review',
    streaming: 'Streaming',
    synthesizing: 'Synthesizing',
    success: kind === 'synthesis' ? 'Synthesis Complete' : 'Complete',
    error: 'Failed',
    timeout: 'Timed out',
    'rate-limited': 'Rate Limited',
    skipped: 'Skipped',
  }[resolved] ?? 'Waiting';

  const variantMap = {
    success: 'status-success',
    'pending-review': 'status-pending',
    streaming: 'status-pending',
    synthesizing: 'status-pending',
    'rate-limited': 'status-error',
    error: 'status-error',
    timeout: 'status-error',
    skipped: 'status-pending',
    queued: 'status-pending',
  };

  return (
    <span className={`status-pill ${variantMap[resolved] ?? 'status-pending'} ${className}`.trim()} {...props}>
      {label}
    </span>
  );
}