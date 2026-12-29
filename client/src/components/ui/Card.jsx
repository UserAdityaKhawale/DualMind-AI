import React from 'react';

export default function Card({
  children,
  className = '',
  padding = true,
  elevated = false,
  ...props
}) {
  return (
    <div
      className={[
        'surface-card',
        padding ? 'p-4' : '',
        elevated ? 'shadow-lg' : '',
        className,
      ].filter(Boolean).join(' ')}
      {...props}
    >
      {children}
    </div>
  );
}
