import React from 'react';
import ShineBorder from '../../ShineBorder.jsx';
import { StatusPill } from '../ui/Badge.jsx';
import { UsageMetrics } from './ResponseCard.jsx';

export default function SynthesisCard({ run, modelsById, usage, busy, onRetrySynthesis, onExport, setNotice }) {
  return <ShineBorder as="section" className="synthesis-card" aria-labelledby="final-heading">
    <div className="section-row">
      <div>
        <p className="page-eyebrow">05 · Consolidated response</p>
        <h2 id="final-heading" className="section-title" style={{ marginTop: '.3rem' }}>Final synthesis</h2>
      </div>
      <div className="flex flex-wrap gap-2">
        {run.synthesis?.status === 'success' && <button type="button" onClick={() => navigator.clipboard.writeText(run.synthesis.text).then(() => setNotice('Copied final answer.')).catch(() => setNotice('Clipboard access is unavailable in this browser.'))} className="button-secondary">Copy</button>}
        {run.synthesis?.status === 'error' && <button type="button" onClick={onRetrySynthesis} disabled={busy} className="button-secondary">Retry synthesis</button>}
        <button type="button" onClick={onExport} className="button-secondary">Export</button>
      </div>
    </div>
    <div className="flex flex-wrap items-center justify-between gap-2" style={{ marginTop: '.55rem' }}>
      <StatusPill status={run.synthesis?.status ?? (busy ? 'pending' : 'queued')} kind="synthesis" role="status"/>
      {run.synthesis?.modelId && <span className="compat-note">Synthesized by {modelsById[run.synthesis.modelId]?.name ?? run.synthesis.model} · {run.synthesis.selectionReason}</span>}
    </div>
    {!run.synthesis && <p className="response-text">Synthesis will start after available answers and reviews finish.</p>}
    {run.synthesis?.status === 'success' && <>
      <div className="response-text">{run.synthesis.text}</div>
      {run.synthesis.reviewCoverage?.completed < run.synthesis.reviewCoverage?.total && <p className="notice">Partial synthesis: some peer reviews failed or were unavailable ({run.synthesis.reviewCoverage.completed}/{run.synthesis.reviewCoverage.total} complete).</p>}
    </>}
    {run.synthesis?.status === 'error' && <div className="error-note">{run.synthesis.error.message}{run.synthesis.attempts?.map((attempt) => <p key={attempt.modelId}>{modelsById[attempt.modelId]?.name ?? attempt.modelId}: {attempt.error.message}</p>)}</div>}
    <UsageMetrics usage={run.synthesis?.usage ?? usage}/>
    <p className="compat-note" style={{ marginTop: '.75rem' }}>Model agreement and peer review do not prove factual correctness. Verify important claims independently.</p>
  </ShineBorder>;
}
