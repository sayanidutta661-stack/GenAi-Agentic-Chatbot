import React, { useEffect } from 'react';

/**
 * Keyboard-only skip link.
 *
 * Public pages each render their own `<main>` element. This assigns the
 * skip-link target once per rendered page instead of duplicating the same id
 * across every page component.
 */
export const SkipLink: React.FC = () => {
  useEffect(() => {
    const main = document.querySelector('main');
    if (!main) return;
    if (!main.id) main.id = 'main-content';
    if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
  });

  return (
    <a href="#main-content" className="skip-link">
      Skip to main content
    </a>
  );
};
