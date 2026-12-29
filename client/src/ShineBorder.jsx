import React from 'react';

export default function ShineBorder({
  as: Element = 'div',
  className = '',
  style,
  children,
  ...props
}) {
  return <Element
    className={['surface-card', className].filter(Boolean).join(' ').trim()}
    style={style}
    {...props}
  >
    {children}
  </Element>;
}