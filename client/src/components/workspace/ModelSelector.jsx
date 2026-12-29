import React from 'react';
import { keyForModel } from '../../lib/api.js';

export default function ModelSelector({ models, selected, maxModels, keys, onToggleModel, modelsError }) {
  return <>
    <div className="model-options">
      {models.map((model) => (
        <label key={model.id} className="model-option">
          <input
            type="checkbox"
            checked={selected.includes(model.id)}
            disabled={!selected.includes(model.id) && selected.length >= maxModels}
            onChange={() => onToggleModel(model.id)}
          />
          <span>
            <strong>{model.name}</strong>
            <small>{model.id}</small>
            <small>{keyForModel(model, keys) ? 'Key configured' : 'Key required'}</small>
          </span>
        </label>
      ))}
    </div>
    {modelsError && <p className="notice">{modelsError}</p>}
  </>;
}
