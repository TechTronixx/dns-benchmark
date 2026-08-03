export type Platform = 'windows' | 'macos' | 'linux' | 'android';

export function detectPlatform(
  ua = navigator.userAgent,
  platform = (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform ?? navigator.platform ?? ''
): Platform {
  const u = ua.toLowerCase();
  const p = platform.toLowerCase();
  if (p.includes('win') || /windows/i.test(u)) return 'windows';
  if (p.includes('mac') || /mac os|iphone|ipad/i.test(u)) return 'macos';
  if (p.includes('android') || /android/i.test(u)) return 'android';
  if (p.includes('linux') || /linux/i.test(u)) return 'linux';
  return 'linux';
}
