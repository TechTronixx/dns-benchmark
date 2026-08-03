export interface Provider {
  id: string;
  name: string;
  primaryIpv4: string;
  secondaryIpv4: string;
  ipv6: string[];
  doh: string | null;
  dot: string | null;
  website: string;
  privacyPolicy: string;
  company: string;
  country: string;
  jurisdiction: string;
  loggingPolicy: string;
  malwareBlocking: boolean;
  adBlocking: boolean;
  familyFiltering: boolean;
  dnssec: boolean;
  ecs: boolean | null;
  anycast: boolean;
  popCount: number | null;
  privacyRating: number;
  securityRating: number;
  availabilityRating: number;
  notes: string;
}

export interface ProviderProbeResult {
  providerId: string;
  avgLatencyMs: number | null;
  minLatencyMs: number | null;
  maxLatencyMs: number | null;
  jitterMs: number | null;
  reliability: number | null;
  reachable: boolean;
  samples: number[];
  staticOnly: boolean;
}

export type Band = 'green' | 'yellow' | 'red' | 'none';

export interface RankedResult {
  provider: Provider;
  result: ProviderProbeResult;
  latencyScore: number;
  reliabilityScore: number;
  privacyScore: number;
  securityScore: number;
  availabilityScore: number;
  overallScore: number;
  band: Band;
}

export interface BenchmarkRun {
  results: ProviderProbeResult[];
  bestLatencyMs: number | null;
  currentDnsLatencyMs: number | null;
  startedAt: number;
  durationMs: number;
}

export interface Recommendation {
  category: string;
  title: string;
  providerId: string;
  providerName: string;
  overallScore: number;
  avgLatencyMs: number | null;
  reliability: number | null;
  strengths: string[];
  drawbacks: string[];
  useCases: string;
  why: string;
}
