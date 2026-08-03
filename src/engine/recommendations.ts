import type { RankedResult, Recommendation } from './types';
import { featuresCount } from './scoring';
import { formatMs, formatReliability, formatScore } from '../utils/format';

function pick(ranked: RankedResult[], scoreFn: (r: RankedResult) => number): RankedResult | null {
  let best: RankedResult | null = null;
  let bestScore = -Infinity;
  for (const r of ranked) {
    const s = scoreFn(r);
    if (s > bestScore) {
      bestScore = s;
      best = r;
    }
  }
  return best;
}

function base(r: RankedResult): Omit<Recommendation, 'category' | 'title' | 'why'> {
  return {
    providerId: r.provider.id,
    providerName: r.provider.name,
    overallScore: r.overallScore,
    avgLatencyMs: r.result.avgLatencyMs,
    reliability: r.result.reliability,
    strengths: [],
    drawbacks: [],
    useCases: ''
  };
}

function strengthsOf(r: RankedResult): string[] {
  const s: string[] = [];
  if (r.provider.malwareBlocking) s.push('Malware/phishing blocking');
  if (r.provider.adBlocking) s.push('Ad and tracker blocking');
  if (r.provider.familyFiltering) s.push('Family filtering');
  if (r.provider.dnssec) s.push('DNSSEC validation');
  if (r.provider.doh) s.push('DNS-over-HTTPS');
  if (r.provider.dot) s.push('DNS-over-TLS');
  if (r.provider.ipv6.length > 0) s.push('IPv6 support');
  if (r.provider.anycast) s.push('Anycast network');
  return s.length > 0 ? s : ['Clean general-purpose resolver'];
}

function drawbacksOf(r: RankedResult, all: RankedResult[]): string[] {
  const d: string[] = [];
  if (r.provider.loggingPolicy !== 'none' && r.provider.loggingPolicy !== 'no logs') {
    d.push(`Logs data (${r.provider.loggingPolicy})`);
  }
  if (!r.provider.dnssec) d.push('No DNSSEC validation');
  if (!r.provider.doh && !r.provider.dot) d.push('No encrypted DNS endpoints');
  const faster = all.filter(
    (x) => x.result.avgLatencyMs !== null && r.result.avgLatencyMs !== null && x.result.avgLatencyMs < r.result.avgLatencyMs
  );
  if (faster.length > 0) d.push('Not the lowest-latency option');
  if (r.provider.popCount === null) d.push('POP count unknown');
  return d;
}

export function generateRecommendations(ranked: RankedResult[]): Recommendation[] {
  const tested = ranked.filter((r) => !r.result.staticOnly && r.result.reachable);
  const all = ranked;

  const fastest = pick(tested, (r) => (r.result.avgLatencyMs === null ? -Infinity : -r.result.avgLatencyMs));
  const gaming = pick(tested, (r) => r.latencyScore - (r.result.jitterMs ?? 0) * 0.5);
  const streaming = pick(tested, (r) => r.reliabilityScore * 0.5 + r.latencyScore * 0.5);
  const privacy = pick(all, (r) => r.privacyScore + (r.provider.doh || r.provider.dot ? 5 : 0));
  const security = pick(all, (r) => r.securityScore + (r.provider.malwareBlocking ? 10 : 0) + (r.provider.dnssec ? 5 : 0));
  const family = pick(all.filter((r) => r.provider.familyFiltering), (r) => r.privacyScore + r.overallScore * 0.1);
  const adBlock = pick(all.filter((r) => r.provider.adBlocking), (r) => r.overallScore);
  const business = pick(tested, (r) => r.availabilityScore + r.reliabilityScore);
  const developer = pick(
    all.filter((r) => r.provider.ipv6.length > 0 && r.provider.doh && r.provider.dot && r.provider.dnssec),
    (r) => r.overallScore
  );
  const overall = pick(all, (r) => r.overallScore);

  const mk = (
    category: string,
    title: string,
    chosen: RankedResult | null,
    why: (r: RankedResult) => string
  ): Recommendation | null => {
    if (!chosen) return null;
    const b = base(chosen);
    return {
      ...b,
      category,
      title,
      strengths: strengthsOf(chosen),
      drawbacks: drawbacksOf(chosen, all),
      useCases: why(chosen),
      why: why(chosen)
    };
  };

  return [
    mk('overall', 'Best Overall', overall, (r) =>
      `Highest overall score (${formatScore(r.overallScore)}/100) balancing latency, reliability, privacy and security.`
    ),
    mk('fastest', 'Fastest DNS', fastest, (r) =>
      `Lowest measured average latency at ${formatMs(r.result.avgLatencyMs)} across ${r.result.samples.length} probes.`
    ),
    mk('gaming', 'Best for Gaming', gaming, (r) =>
      `Lowest latency (${formatMs(r.result.avgLatencyMs)}) with consistent responses (jitter ${formatMs(r.result.jitterMs)}).`
    ),
    mk('streaming', 'Best for Streaming', streaming, (r) =>
      `Reliable (${formatReliability(r.result.reliability)}) and low-latency (${formatMs(r.result.avgLatencyMs)}) resolution.`
    ),
    mk('privacy', 'Best for Privacy', privacy, (r) =>
      `Strong privacy rating (${r.provider.privacyRating}/5), ${r.provider.loggingPolicy}, encrypted DNS (${r.provider.doh ? 'DoH' : ''}${r.provider.doh && r.provider.dot ? ' + ' : ''}${r.provider.dot ? 'DoT' : ''}).`
    ),
    mk('security', 'Best for Security', security, (r) =>
      `${r.provider.malwareBlocking ? 'Malware blocking, ' : ''}${r.provider.dnssec ? 'DNSSEC validation, ' : ''}security rating ${r.provider.securityRating}/5.`
    ),
    mk('family', 'Best Family DNS', family, (r) =>
      `Family filtering and ${r.provider.securityRating}/5 security rating; blocks adult content.`
    ),
    mk('adblock', 'Best Ad Blocking DNS', adBlock, (r) =>
      `Built-in ad and tracker blocking with an overall score of ${formatScore(r.overallScore)}/100.`
    ),
    mk('business', 'Best Business DNS', business, (r) =>
      `High availability rating (${r.provider.availabilityRating}/5) and ${formatReliability(r.result.reliability)} reliability.`
    ),
    mk('developer', 'Best Developer DNS', developer, (r) =>
      `Fast resolution with IPv6, DoH, DoT and DNSSEC (${featuresCount(r.provider)} advanced features).`
    )
  ].filter((x): x is Recommendation => x !== null);
}
