import React from 'react';

export default function Button({
  children,
  className = '',
  variant = 'primary',
  disabled = false,
  loading = false,
  onClick,
  type = 'button',
  ...props
}) {
  const variants = {
    primary: 'button-primary',
    secondary: 'button-secondary',
    ghost: 'button-ghost',
    danger: 'button-danger',
  };
  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={[
        variants[variant],
        disabled && 'opacity-48 cursor-not-allowed',
        loading && 'opacity-70',
        className,
      ].filter(Boolean).join(' ')}
      {...props}
    >
      {loading && <span className="mr-2">Loading…</span>}
      {children}
    </button>
  );
}
