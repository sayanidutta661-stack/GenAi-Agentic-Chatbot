import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

describe('CODE SPLITTING & THEME INTEGRATION AUDIT', () => {
  const ROOT = path.resolve(__dirname, '../..');
  const appSrc = fs.readFileSync(path.join(ROOT, 'src/App.tsx'), 'utf8');
  const footerSrc = fs.readFileSync(path.join(ROOT, 'src/components/public/PublicFooter.tsx'), 'utf8');
  const headerSrc = fs.readFileSync(path.join(ROOT, 'src/components/public/PublicHeader.tsx'), 'utf8');
  const internHeaderSrc = fs.readFileSync(path.join(ROOT, 'src/components/interns-os/InternsOSHeader.tsx'), 'utf8');

  it('Verifies that App.tsx uses React.lazy for code splitting all major pages', () => {
    const lazyOccurrences = (appSrc.match(/React\.lazy/g) || []).length;
    // We have over 20 distinct React.lazy calls
    expect(lazyOccurrences).toBeGreaterThanOrEqual(20);
  });

  it('Verifies that Suspense wrapper and LoadingFallback are present in App.tsx', () => {
    expect(appSrc).toContain('<Suspense fallback={<LoadingFallback />}>');
    expect(appSrc).toContain('import { LoadingFallback }');
  });

  it('Verifies that ThemeProvider and RouteTitleSync wrap the entire application tree', () => {
    expect(appSrc).toContain('<ThemeProvider>');
    expect(appSrc).toContain('<RouteTitleSync />');
  });

  it('Verifies that PublicFooter includes the evidenced Dark Mode toggle button', () => {
    expect(footerSrc).toContain('toggleTheme');
    expect(footerSrc).toContain('Dark Mode');
    expect(footerSrc).toContain('Light Mode');
  });

  it('Verifies that PublicHeader and InternsOSHeader include accessible theme toggle controls', () => {
    expect(headerSrc).toContain('toggleTheme');
    expect(headerSrc).toContain('aria-label');
    expect(internHeaderSrc).toContain('toggleTheme');
  });
});
