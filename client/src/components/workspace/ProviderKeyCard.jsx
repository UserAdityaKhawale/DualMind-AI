import React from 'react';
import ShineBorder from '../../ShineBorder.jsx';

export default function ProviderKeyCard({ provider, value, onChange, visible, onToggleVisible, testStatus, onTest, onClear }) {
  const testState = testStatus?.status;
  return <ShineBorder as="article" className="provider-card">
    <div className="provider-title">
      <div className="provider-header">
        <h3 className="provider-name">{provider.name}</h3>
        <p className="provider-status">{value.trim() ? 'Configured' : 'Not configured'}</p>
      </div>
      <span className={`status-pill ${value.trim() ? 'status-success' : ''}`} aria-label={value.trim() ? 'Configured' : 'Not configured'}>
        {value.trim() ? 'Ready' : 'No key'}
      </span>
    </div>
    <div className="provider-input floating-field">
      <div className="floating-input-wrap">
        <input
          id={`key-${provider.id}`}
          type={visible ? 'text' : 'password'}
          autoComplete="off"
          spellCheck="false"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder=" "
          className="field"
          aria-label={provider.label}
        />
        <label htmlFor={`key-${provider.id}`}>API key</label>
      </div>
      <button type="button" onClick={onToggleVisible} className="small-action">
        {visible ? 'Hide' : 'Show'}
      </button>
    </div>
    <div className="provider-actions">
      <button
        type="button"
        onClick={onTest}
        disabled={!value.trim() || testState === 'pending'}
        className="small-action"
      >
        {testState === 'pending' ? 'Testing…' : 'Test'}
      </button>
      {value && <button type="button" onClick={onClear} className="small-action">Remove key</button>}
      {testState === 'connected' && <span className="provider-status-good">Connected</span>}
      {testState === 'failed' && <span className="provider-status-error">{testStatus.message}</span>}
    </div>
  </ShineBorder>;
}
