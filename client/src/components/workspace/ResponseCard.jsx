import React from 'react';
import ShineBorder from '../../ShineBorder.jsx';
import { StatusPill } from '../ui/Badge.jsx';

export function UsageMetrics({ usage, durationMs }) {
  if (!usage && durationMs == null) return null;
  return <div className="response-meta">
    {durationMs != null && <span className="metric-chip">{(durationMs / 1000).toFixed(1)}s</span>}
    {usage?.inputTokens != null && <span className="metric-chip">{usage.inputTokens.toLocaleString()} input tokens</span>}
    {usage?.outputTokens != null && <span className="metric-chip">{usage.outputTokens.toLocaleString()} output tokens</span>}
    {usage?.inputTokens == null && usage?.outputTokens == null && usage && <span className="metric-chip">Token usage unavailable</span>}
  </div>;
}

export default function ResponseCard({ model, result, onRetry }) {
  const status = result?.status ?? 'queued';
  return <ShineBorder as="article" className="response-card">
    <div className="response-header"><div><p>{model.provider}</p><h3>{model.name}</h3><p style={{ marginTop: '.2rem', textTransform: 'none', letterSpacing: 0 }}>{model.id}</p></div><StatusPill status={status} error={result?.error}/></div>
    {status === 'pending' && !result.text && <p className="response-text" aria-label={`${model.name} is responding`}>Waiting for the first streamed token…</p>}
    {status === 'pending' && result.text && <div className="response-text" aria-label={`${model.name} response streaming`}>{result.text}<span className="stream-caret" aria-hidden="true"/></div>}
    {status === 'queued' && <p className="response-text">Independent response will appear here when you run a prompt.</p>}
    {status === 'success' && <div className="response-text">{result.text}</div>}
    {['error', 'timeout'].includes(status) && <div className="response-text">{result.text && <p>{result.text}</p>}<p className="error-note">{result.error?.message ?? 'This model could not complete the request.'}</p></div>}
    <UsageMetrics usage={result?.usage} durationMs={result?.durationMs}/>
    {['error', 'timeout'].includes(status) && onRetry && <button type="button" onClick={onRetry} className="small-action retry-action">Retry this model</button>}
  </ShineBorder>;
}
