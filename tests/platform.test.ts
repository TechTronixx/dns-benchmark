import { describe, it, expect } from 'vitest';
import { detectPlatform } from '../src/utils/platform';
import { GUIDES, guideForPlatform, buildGuide, buildDownload } from '../src/data/setup-guides';
import { providerById } from '../src/data/providers';

describe('platform detection', () => {
  it('detects Windows', () => {
    expect(detectPlatform('Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 'Win32')).toBe('windows');
  });
  it('detects macOS', () => {
    expect(detectPlatform('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 'MacIntel')).toBe('macos');
  });
  it('detects Android', () => {
    expect(detectPlatform('Mozilla/5.0 (Linux; Android 13; Pixel 7)', 'Linux armv8l')).toBe('android');
  });
  it('detects Linux', () => {
    expect(detectPlatform('Mozilla/5.0 (X11; Linux x86_64)', 'Linux x86_64')).toBe('linux');
  });
  it('falls back to linux for unknown', () => {
    expect(detectPlatform('weird-agent', '')).toBe('linux');
  });
});

describe('setup guides', () => {
  it('covers exactly the four platforms', () => {
    expect(GUIDES.map((g) => g.platform).sort()).toEqual(['android', 'linux', 'macos', 'windows']);
  });
  it('has steps for every platform', () => {
    for (const g of GUIDES) expect(g.steps.length).toBeGreaterThanOrEqual(3);
  });
  it('builds per-OS commands', () => {
    const p = providerById('cloudflare')!;
    const win = buildGuide(p, 'windows');
    expect(win.steps.find((s) => s.title === 'Verify it worked')?.command).toBe('nslookup example.com');
    const linux = buildGuide(p, 'linux');
    const setCmd = linux.steps.find((s) => s.title === 'Set DNS for the link')?.command;
    expect(setCmd).toContain('1.1.1.1');
    const android = buildGuide(p, 'android');
    expect(android.steps.every((s) => !s.command)).toBe(true);
  });
  it('builds downloads per platform', () => {
    const p = providerById('cloudflare')!;
    expect(buildDownload(p, 'linux').filename).toBe('resolv-cloudflare.conf');
    expect(buildDownload(p, 'windows').content).toContain('1.1.1.1');
    expect(buildDownload(p, 'macos').filename.endsWith('.sh')).toBe(true);
  });
  it('resolves guide by platform', () => {
    expect(guideForPlatform('macos').title).toBe('macOS');
  });
});
