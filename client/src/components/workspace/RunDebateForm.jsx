import React from 'react';

export default function RunDebateForm({
  mode,
  onToggleMode,
  synthesizer,
  onSynthesizerChange,
  concurrency,
  onConcurrencyChange,
  maxParallelRequests,
  selectedModels,
  prompt,
  onPromptChange,
  callCount,
  runnableCount,
  reviewCallCount,
  synthesisCallCount,
  busy,
  stage,
  hasRun,
  onSubmit,
  notice,
}) {
  return <>
    {mode === 'advanced' && <div className="advanced-options">
      <label className="advanced-field">Synthesis model
        <select className="field" value={synthesizer} onChange={(event) => onSynthesizerChange(event.target.value)}>
          <option value="auto">Automatic fallback</option>
          {selectedModels.map((model) => <option key={model.id} value={model.id}>{model.name}</option>)}
        </select>
      </label>
      <label className="advanced-field">Parallel requests
        <select className="field" value={concurrency} onChange={(event) => onConcurrencyChange(Number(event.target.value))}>
          {Array.from({ length: maxParallelRequests }, (_, index) => index + 1).map((count) => <option key={count} value={count}>{count}</option>)}
        </select>
      </label>
    </div>}
    <button type="button" className="text-action" onClick={onToggleMode}>{mode === 'simple' ? 'Show advanced options' : 'Hide advanced options'}</button>
    <form onSubmit={(event) => { event.preventDefault(); onSubmit(); }} className="prompt-form">
      <label className="prompt-label" htmlFor="prompt">Your question</label>
      <textarea
        id="prompt"
        value={prompt}
        onChange={(event) => onPromptChange(event.target.value)}
        maxLength={12000}
        rows={4}
        placeholder="Ask a question or compare approaches…"
        className="prompt-field"
      />
      <div className="run-toolbar">
        <div className="estimate">Estimated calls: <strong>{callCount}</strong> ({runnableCount} answers + {reviewCallCount} reviews + {synthesisCallCount} synthesis)<br/>Provider usage may incur charges; exact prices are not estimated.</div>
        <button type="submit" disabled={busy || !prompt.trim() || !selectedModels.length} className="button-primary">{busy ? `${stage || 'Running'}…` : hasRun ? 'Run another debate' : 'Run debate'}</button>
      </div>
      {notice && <p className="notice" role="alert">{notice}</p>}
    </form>
  </>;
}
