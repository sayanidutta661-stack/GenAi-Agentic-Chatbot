import { describe, expect, it } from 'vitest';
import {
  generateSessionToken,
  getCorsHeaders,
  hashPassword,
  hashSessionToken,
  legacyHashPassword,
  RateLimiter,
  verifyPassword
} from './security';

describe('server security primitives', () => {
  it('hashes passwords with salted scrypt and verifies them in constant time', () => {
    const first = hashPassword('correct horse battery staple');
    const second = hashPassword('correct horse battery staple');

    expect(first.startsWith('scrypt$16384$8$1$')).toBe(true);
    expect(first).not.toBe(second);
    expect(verifyPassword('correct horse battery staple', first)).toEqual({ valid: true, needsRehash: false });
    expect(verifyPassword('wrong password', first).valid).toBe(false);
  });

  it('verifies legacy hashes once and flags them for transparent migration', () => {
    const legacy = legacyHashPassword('secure-password');
    expect(verifyPassword('secure-password', legacy)).toEqual({ valid: true, needsRehash: true });
    expect(verifyPassword('wrong', legacy).valid).toBe(false);
  });

  it('generates cryptographically random, non-replayable session identifiers', () => {
    const first = generateSessionToken();
    const second = generateSessionToken();

    expect(first).toMatch(/^tok_[A-Za-z0-9_-]{40,}$/);
    expect(first).not.toBe(second);
    expect(hashSessionToken(first)).toMatch(/^[a-f0-9]{64}$/);
    expect(hashSessionToken(first)).toBe(hashSessionToken(first));
    expect(hashSessionToken(first)).not.toBe(first);
  });

  it('enforces rate limits per key and reports retry timing', () => {
    const limiter = new RateLimiter();
    expect(limiter.check('ip', 2, 60_000).allowed).toBe(true);
    expect(limiter.check('ip', 2, 60_000).allowed).toBe(true);
    const blocked = limiter.check('ip', 2, 60_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
    expect(limiter.check('other-ip', 2, 60_000).allowed).toBe(true);
  });

  it('never emits a wildcard CORS origin', () => {
    const previous = process.env.CORS_ORIGINS;
    process.env.CORS_ORIGINS = 'https://app.example';
    try {
      expect(getCorsHeaders('https://app.example')['Access-Control-Allow-Origin']).toBe('https://app.example');
      expect(getCorsHeaders('https://evil.example')['Access-Control-Allow-Origin']).toBeUndefined();
      expect(getCorsHeaders(undefined)['Access-Control-Allow-Origin']).toBeUndefined();
    } finally {
      if (previous === undefined) delete process.env.CORS_ORIGINS;
      else process.env.CORS_ORIGINS = previous;
    }
  });
});
