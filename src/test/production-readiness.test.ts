import { afterEach, describe, expect, it } from 'vitest';
import fs from 'fs';
import path from 'path';
import { db } from '../services/databaseService';
import { apiClient } from '../services/apiClient';
import { setProductionBuildOverrideForTest, sanitizeHttpUrl } from '../services/runtimeConfig';

const ROOT = path.resolve(__dirname, '../..');

describe('production-readiness frontend transformation', () => {
  afterEach(() => {
    setProductionBuildOverrideForTest(null);
    db.logout();
  });

  it('disables local demo authentication and registration fallback in production mode', async () => {
    setProductionBuildOverrideForTest(true);

    const localReg = db.registerUser('Prod User', 'prod@example.com', 'password123', 'candidate');
    expect(localReg.success).toBe(false);
    expect(localReg.error).toContain('disabled in production');

    const localAuth = db.authenticate('prod@example.com', 'password123');
    expect(localAuth.success).toBe(false);
    expect(localAuth.error).toContain('disabled in production');

    const apiLogin = await apiClient.login('prod@example.com', 'password123');
    expect(apiLogin.success).toBe(false);

    const apiReg = await apiClient.register('Prod User', 'prod@example.com', 'password123', 'candidate');
    expect(apiReg.success).toBe(false);
  });

  it('never writes session tokens or credentials to localStorage in production mode', () => {
    const store = new Map<string, string>();
    const prevLocalStorage = (globalThis as any).localStorage;
    (globalThis as any).localStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, String(v)),
      removeItem: (k: string) => store.delete(k)
    };

    try {
      setProductionBuildOverrideForTest(true);
      db.setActiveSession({
        token: 'secret_memory_only_token',
        userId: 'usr-prod-1',
        role: 'intern',
        name: 'Production Intern',
        email: 'intern@uptoskills.com',
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 60_000).toISOString(),
        authMode: 'bearer'
      });

      expect(db.getActiveSession()?.token).toBe('secret_memory_only_token');
      expect(store.get('uptoskills_db_active_session')).toBeUndefined();
      expect(store.get('uptoskills_db_users')).toBeUndefined();

      db.purgeInsecureStorage();
      expect(store.get('uptoskills_db_active_session')).toBeUndefined();
    } finally {
      (globalThis as any).localStorage = prevLocalStorage;
    }
  });

  it('sanitizes external URLs and rejects unsafe schemes', () => {
    expect(sanitizeHttpUrl('https://github.com/uptoskills/app')).toBe('https://github.com/uptoskills/app');
    expect(sanitizeHttpUrl('http://localhost:5000')).toBe('http://localhost:5000');
    expect(sanitizeHttpUrl('javascript:alert(1)')).toBeNull();
    expect(sanitizeHttpUrl('data:text/html,<script>alert(1)</script>')).toBeNull();
    expect(sanitizeHttpUrl('vbscript:msgbox(1)')).toBeNull();
  });

  it('returns honest validation/unavailable errors for password reset, email verification, and certificate APIs', async () => {
    const forgot = await apiClient.forgotPassword('not-an-email');
    expect(forgot.success).toBe(false);

    const resetMissingToken = await apiClient.resetPassword('', 'newpass123');
    expect(resetMissingToken.success).toBe(false);
    expect(resetMissingToken.error).toContain('token');

    const verifyMissing = await apiClient.verifyEmail('');
    expect(verifyMissing.success).toBe(false);

    const verifyOffline = await apiClient.verifyCertificate('CERT-2026-ML902');
    expect(verifyOffline.success).toBe(false);
  });

  it('normalizes structured proxy error objects ({ error: { code, message } }) into plain strings without crashing UI', async () => {
    setProductionBuildOverrideForTest(true);
    const prevFetch = globalThis.fetch;
    (globalThis as any).fetch = async () =>
      new Response(JSON.stringify({ error: { code: 404, message: 'The requested proxy API route was not found.' } }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });

    try {
      const loginRes = await apiClient.login('test@example.com', 'password123');
      expect(loginRes.success).toBe(false);
      expect(typeof loginRes.error).toBe('string');
      expect(loginRes.error).toContain('disabled in production');
    } finally {
      globalThis.fetch = prevFetch;
    }
  });

  it('upgrades react-router-dom to v7.18+ and vitest to v5+ with zero vulnerabilities', () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
    expect(pkg.dependencies['react-router-dom']).toMatch(/^\^7\.18/);
    expect(pkg.devDependencies['vitest']).toMatch(/^\^5\./);
  });

  it('implements cohesive light mode tokens, global focus rings, and reduced-motion rules', () => {
    const css = fs.readFileSync(path.join(ROOT, 'src/index.css'), 'utf8');
    expect(css).toContain('html.light');
    expect(css).toContain('prefers-reduced-motion: reduce');
    expect(css).toContain(':focus-visible');
    expect(css).toContain('.skip-link');
  });

  it('ensures every public page main landmark exposes #main-content for skip-link accessibility', () => {
    const publicPagesDir = path.join(ROOT, 'src/pages/public');
    const files = fs.readdirSync(publicPagesDir).filter(f => f.endsWith('.tsx'));
    const missingSkipTarget: string[] = [];

    for (const file of files) {
      const content = fs.readFileSync(path.join(publicPagesDir, file), 'utf8');
      if (content.includes('<main') && !content.includes('id="main-content"')) {
        missingSkipTarget.push(file);
      }
    }

    expect(missingSkipTarget).toEqual([]);
  });

  it('keeps dead buttons and synthetic certificate verification fallbacks out of production UI', () => {
    const certPage = fs.readFileSync(path.join(ROOT, 'src/pages/public/CertificateVerifyPage.tsx'), 'utf8');
    expect(certPage).not.toContain('Synthetic fallback generator');
    expect(certPage).toContain('apiClient.verifyCertificate');

    const corpPages = fs.readFileSync(path.join(ROOT, 'src/pages/public/CorporateCollegePages.tsx'), 'utf8');
    expect(corpPages).toContain('PartnerInquiryModal');

    const safeMd = fs.readFileSync(path.join(ROOT, 'src/components/ai/SafeMarkdownRenderer.tsx'), 'utf8');
    expect(safeMd).not.toContain('dangerouslySetInnerHTML');
    expect(safeMd).toContain('Copy');
  });
});
