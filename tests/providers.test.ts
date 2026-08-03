import { describe, it, expect } from 'vitest';
import { PROVIDERS, providerById } from '../src/data/providers';

const IPV4_RE = /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/;
const IPV6_RE = /^[0-9a-f:]+$/i;

describe('provider dataset', () => {
  it('has unique ids', () => {
    const ids = PROVIDERS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('has valid IPv4 addresses', () => {
    for (const p of PROVIDERS) {
      expect(IPV4_RE.test(p.primaryIpv4), `${p.id} primary`).toBe(true);
      expect(IPV4_RE.test(p.secondaryIpv4), `${p.id} secondary`).toBe(true);
    }
  });

  it('has valid IPv6 addresses where declared', () => {
    for (const p of PROVIDERS) {
      for (const v6 of p.ipv6) expect(IPV6_RE.test(v6), `${p.id} ipv6 ${v6}`).toBe(true);
    }
  });

  it('has https DoH endpoints where declared', () => {
    for (const p of PROVIDERS) {
      if (p.doh) expect(p.doh.startsWith('https://'), `${p.id} doh`).toBe(true);
    }
  });

  it('has ratings within 1-5', () => {
    for (const p of PROVIDERS) {
      expect(p.privacyRating).toBeGreaterThanOrEqual(1);
      expect(p.privacyRating).toBeLessThanOrEqual(5);
      expect(p.securityRating).toBeGreaterThanOrEqual(1);
      expect(p.securityRating).toBeLessThanOrEqual(5);
      expect(p.availabilityRating).toBeGreaterThanOrEqual(1);
      expect(p.availabilityRating).toBeLessThanOrEqual(5);
    }
  });

  it('has required text fields', () => {
    for (const p of PROVIDERS) {
      expect(p.name.length).toBeGreaterThan(0);
      expect(p.website.length).toBeGreaterThan(0);
      expect(p.privacyPolicy.length).toBeGreaterThan(0);
      expect(p.loggingPolicy.length).toBeGreaterThan(0);
    }
  });

  it('contains the headline providers', () => {
    const ids = PROVIDERS.map((p) => p.id);
    for (const id of ['cloudflare', 'google', 'quad9', 'adguard', 'opendns', 'nextdns']) {
      expect(ids).toContain(id);
    }
  });

  it('resolves providerById', () => {
    expect(providerById('cloudflare')?.company).toBe('Cloudflare, Inc.');
    expect(providerById('nope')).toBeUndefined();
  });
});
