import { describe, expect, it } from 'vitest';
import { isTokenExpired, resolveTokenExpiresAt, type AuthTokens } from '@/core/auth';

const baseTokens = (overrides: Partial<AuthTokens> = {}): AuthTokens => ({
  accessToken: 'header.payload.signature',
  refreshToken: 'refresh',
  expiresIn: 3600,
  accessTokenExpiresAt: '2026-12-26T22:00:00.000Z',
  ...overrides,
});

describe('resolveTokenExpiresAt', () => {
  it('uses accessTokenExpiresAt from backend when valid', () => {
    const expiresAt = resolveTokenExpiresAt(baseTokens(), Date.parse('2026-12-26T21:00:00.000Z'));
    expect(expiresAt).toBe('2026-12-26T22:00:00.000Z');
  });

  it('falls back to expiresIn seconds when accessTokenExpiresAt is missing', () => {
    const now = Date.parse('2026-12-26T21:00:00.000Z');
    const expiresAt = resolveTokenExpiresAt(
      baseTokens({ accessTokenExpiresAt: '', expiresIn: 3600 }),
      now,
    );
    expect(expiresAt).toBe('2026-12-26T22:00:00.000Z');
  });

  it('falls back to JWT exp claim when expiresIn is invalid', () => {
    const payload = Buffer.from(JSON.stringify({ exp: 1_800_000_000 })).toString('base64url');
    const expiresAt = resolveTokenExpiresAt(
      baseTokens({
        accessTokenExpiresAt: '',
        expiresIn: 0,
        accessToken: `h.${payload}.s`,
      }),
      Date.parse('2026-12-26T21:00:00.000Z'),
    );
    expect(expiresAt).toBe(new Date(1_800_000_000 * 1000).toISOString());
  });
});

describe('isTokenExpired', () => {
  const now = Date.parse('2026-12-26T21:00:00.000Z');

  it('returns false while the expiry is in the future', () => {
    expect(isTokenExpired('2026-12-26T21:00:01.000Z', now)).toBe(false);
  });

  it('returns true when the expiry is reached or in the past', () => {
    expect(isTokenExpired('2026-12-26T21:00:00.000Z', now)).toBe(true);
    expect(isTokenExpired('2026-12-26T20:59:59.000Z', now)).toBe(true);
  });

  it('treats missing or invalid expiry as expired', () => {
    expect(isTokenExpired(null, now)).toBe(true);
    expect(isTokenExpired('not-a-date', now)).toBe(true);
  });
});
