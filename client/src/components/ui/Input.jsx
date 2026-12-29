import React from 'react';

export function Input({ id, value, onChange, placeholder = '', type = 'text', disabled = false, className = '', ...props }) {
  return (
    <input
      id={id}
      type={type}
      value={value ?? ''}
      onChange={onChange}
      placeholder={placeholder}
      disabled={disabled}
      className={['field', className].filter(Boolean).join(' ')}
      {...props}
    />
  );
}

export function Textarea({ id, value, onChange, placeholder = '', disabled = false, rows = 4, maxLength, className = '', ...props }) {
  return (
    <textarea
      id={id}
      value={value ?? ''}
      onChange={onChange}
      placeholder={placeholder}
      disabled={disabled}
      rows={rows}
      maxLength={maxLength}
      className={['prompt-field', className].filter(Boolean).join(' ')}
      {...props}
    />
  );
}

export function Select({ id, value, onChange, children, disabled = false, className = '', ...props }) {
  return (
    <select
      id={id}
      value={value ?? ''}
      onChange={onChange}
      disabled={disabled}
      className={['field', className].filter(Boolean).join(' ')}
      {...props}
    >
      {children}
    </select>
  );
}