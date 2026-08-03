import type { Provider } from '../engine/types';

export const PROVIDERS: Provider[] = [
  {
    id: 'cloudflare', name: 'Cloudflare', primaryIpv4: '1.1.1.1', secondaryIpv4: '1.0.0.1',
    ipv6: ['2606:4700:4700::1111', '2606:4700:4700::1001'],
    doh: 'https://cloudflare-dns.com/dns-query', dot: '1.1.1.1',
    website: 'https://1.1.1.1', privacyPolicy: 'https://developers.cloudflare.com/1.1.1.1/privacy/',
    company: 'Cloudflare, Inc.', country: 'United States', jurisdiction: 'US',
    loggingPolicy: 'none', malwareBlocking: false, adBlocking: false, familyFiltering: false,
    dnssec: true, ecs: false, anycast: true, popCount: 330,
    privacyRating: 5, securityRating: 4, availabilityRating: 5,
    notes: 'Largest anycast network; no logs.'
  },
  {
    id: 'cloudflare-family', name: 'Cloudflare Family', primaryIpv4: '1.1.1.2', secondaryIpv4: '1.0.0.2',
    ipv6: ['2606:4700:4700::1112', '2606:4700:4700::1002'],
    doh: 'https://family.cloudflare-dns.com/dns-query', dot: '1.1.1.2',
    website: 'https://1.1.1.1/family/', privacyPolicy: 'https://developers.cloudflare.com/1.1.1.1/privacy/',
    company: 'Cloudflare, Inc.', country: 'United States', jurisdiction: 'US',
    loggingPolicy: 'none', malwareBlocking: true, adBlocking: false, familyFiltering: true,
    dnssec: true, ecs: false, anycast: true, popCount: 330,
    privacyRating: 5, securityRating: 5, availabilityRating: 5,
    notes: 'Blocks malware and adult content.'
  },
  {
    id: 'google', name: 'Google Public DNS', primaryIpv4: '8.8.8.8', secondaryIpv4: '8.8.4.4',
    ipv6: ['2001:4860:4860::8888', '2001:4860:4860::8844'],
    doh: 'https://dns.google/dns-query', dot: '8.8.8.8',
    website: 'https://dns.google', privacyPolicy: 'https://developers.google.com/speed/public-dns/privacy',
    company: 'Google LLC', country: 'United States', jurisdiction: 'US',
    loggingPolicy: 'temporary (24-48h)', malwareBlocking: false, adBlocking: false, familyFiltering: false,
    dnssec: true, ecs: true, anycast: true, popCount: 25,
    privacyRating: 3, securityRating: 4, availabilityRating: 5,
    notes: 'Served from Google\'s global network.'
  },
  {
    id: 'opendns', name: 'OpenDNS', primaryIpv4: '208.67.222.222', secondaryIpv4: '208.67.220.220',
    ipv6: ['2620:119:35::35', '2620:119:53::53'],
    doh: 'https://doh.opendns.com/dns-query', dot: '208.67.222.222',
    website: 'https://www.opendns.com', privacyPolicy: 'https://www.cisco.com/c/en/us/about/legal/privacy-full.html',
    company: 'Cisco / OpenDNS', country: 'United States', jurisdiction: 'US',
    loggingPolicy: 'retains some', malwareBlocking: true, adBlocking: false, familyFiltering: false,
    dnssec: true, ecs: true, anycast: true, popCount: 30,
    privacyRating: 3, securityRating: 4, availabilityRating: 4,
    notes: 'Long-running commercial resolver; legacy but reliable.'
  },
  {
    id: 'quad9', name: 'Quad9', primaryIpv4: '9.9.9.9', secondaryIpv4: '149.112.112.112',
    ipv6: ['2620:fe::fe', '2620:fe::9'],
    doh: 'https://dns.quad9.net/dns-query', dot: '9.9.9.9',
    website: 'https://quad9.net', privacyPolicy: 'https://quad9.net/privacy/',
    company: 'Quad9 Foundation / IBM', country: 'Switzerland', jurisdiction: 'CH',
    loggingPolicy: 'none', malwareBlocking: true, adBlocking: false, familyFiltering: false,
    dnssec: true, ecs: false, anycast: true, popCount: 350,
    privacyRating: 5, securityRating: 5, availabilityRating: 5,
    notes: 'Threat-intelligence blocking; run with IBM and PCH.'
  },
  {
    id: 'adguard', name: 'AdGuard DNS', primaryIpv4: '94.140.14.14', secondaryIpv4: '94.140.15.15',
    ipv6: ['2a10:50c0::ad1:ff', '2a10:50c0::ad2:ff'],
    doh: 'https://dns.adguard-dns.com/dns-query', dot: 'dns.adguard-dns.com',
    website: 'https://adguard-dns.io', privacyPolicy: 'https://adguard-dns.io/en/privacy.html',
    company: 'AdGuard Software Ltd', country: 'Cyprus', jurisdiction: 'CY',
    loggingPolicy: 'none', malwareBlocking: true, adBlocking: true, familyFiltering: false,
    dnssec: true, ecs: false, anycast: true, popCount: 180,
    privacyRating: 5, securityRating: 4, availabilityRating: 4,
    notes: 'Blocks ads, trackers and malware by default.'
  },
  {
    id: 'adguard-family', name: 'AdGuard DNS Family', primaryIpv4: '94.140.14.15', secondaryIpv4: '94.140.15.16',
    ipv6: ['2a10:50c0::bad1:ff', '2a10:50c0::bad2:ff'],
    doh: 'https://family.adguard-dns.com/dns-query', dot: 'family.adguard-dns.com',
    website: 'https://adguard-dns.io', privacyPolicy: 'https://adguard-dns.io/en/privacy.html',
    company: 'AdGuard Software Ltd', country: 'Cyprus', jurisdiction: 'CY',
    loggingPolicy: 'none', malwareBlocking: true, adBlocking: true, familyFiltering: true,
    dnssec: true, ecs: false, anycast: true, popCount: 180,
    privacyRating: 5, securityRating: 5, availabilityRating: 4,
    notes: 'Family protection with adult-content blocking.'
  },
  {
    id: 'nextdns', name: 'NextDNS', primaryIpv4: '45.90.28.0', secondaryIpv4: '45.90.30.0',
    ipv6: [],
    doh: 'https://dns.nextdns.io/dns-query', dot: 'dns.nextdns.io',
    website: 'https://nextdns.io', privacyPolicy: 'https://nextdns.io/privacy',
    company: 'NextDNS Inc.', country: 'United States', jurisdiction: 'US',
    loggingPolicy: 'none (configurable)', malwareBlocking: true, adBlocking: true, familyFiltering: true,
    dnssec: true, ecs: true, anycast: true, popCount: 100,
    privacyRating: 5, securityRating: 4, availabilityRating: 4,
    notes: 'Configurable filtering with per-device profiles.'
  },
  {
    id: 'cleanbrowsing', name: 'CleanBrowsing', primaryIpv4: '185.228.168.9', secondaryIpv4: '185.228.169.9',
    ipv6: ['2a0d:2a00:1::', '2a0d:2a00:2::'],
    doh: 'https://doh.cleanbrowsing.org/doh/family-filter/', dot: 'family-filter-dns.cleanbrowsing.org',
    website: 'https://cleanbrowsing.org', privacyPolicy: 'https://cleanbrowsing.org/privacy',
    company: 'CleanBrowsing Inc.', country: 'United States', jurisdiction: 'US',
    loggingPolicy: 'minimal', malwareBlocking: true, adBlocking: false, familyFiltering: true,
    dnssec: true, ecs: false, anycast: true, popCount: 20,
    privacyRating: 4, securityRating: 5, availabilityRating: 4,
    notes: 'Family filter blocks adult content and malware.'
  },
  {
    id: 'controld', name: 'Control D', primaryIpv4: '76.76.2.0', secondaryIpv4: '76.76.10.0',
    ipv6: ['2606:1a40::1', '2606:1a40::2'],
    doh: 'https://dns.controld.com/dns-query', dot: 'dns.controld.com',
    website: 'https://controld.com', privacyPolicy: 'https://controld.com/privacy',
    company: 'Control D', country: 'Canada', jurisdiction: 'CA',
    loggingPolicy: 'none (configurable)', malwareBlocking: true, adBlocking: true, familyFiltering: true,
    dnssec: true, ecs: true, anycast: true, popCount: 200,
    privacyRating: 5, securityRating: 4, availabilityRating: 4,
    notes: 'Configurable DNS firewall with proxy options.'
  },
  {
    id: 'dns0-eu', name: 'DNS0.eu', primaryIpv4: '193.110.81.0', secondaryIpv4: '185.253.5.0',
    ipv6: ['2a0f:fc80::', '2a0f:fc81::'],
    doh: 'https://zero.dns0.eu/dns-query', dot: 'zero.dns0.eu',
    website: 'https://dns0.eu', privacyPolicy: 'https://www.dns0.eu/privacy',
    company: 'DNS0 (EU consortium)', country: 'European Union', jurisdiction: 'EU',
    loggingPolicy: 'none', malwareBlocking: true, adBlocking: false, familyFiltering: false,
    dnssec: true, ecs: false, anycast: true, popCount: 40,
    privacyRating: 5, securityRating: 5, availabilityRating: 4,
    notes: 'EU-based, GDPR-aligned, threat blocking.'
  },
  {
    id: 'mullvad', name: 'Mullvad DNS', primaryIpv4: '194.242.2.2', secondaryIpv4: '194.242.2.3',
    ipv6: ['2a07:e340::2', '2a07:e340::3'],
    doh: 'https://dns.mullvad.net/dns-query', dot: 'dns.mullvad.net',
    website: 'https://mullvad.net/dns', privacyPolicy: 'https://mullvad.net/help/privacy-policy',
    company: 'Mullvad VPN AB', country: 'Sweden', jurisdiction: 'SE',
    loggingPolicy: 'none', malwareBlocking: true, adBlocking: true, familyFiltering: false,
    dnssec: true, ecs: false, anycast: true, popCount: 25,
    privacyRating: 5, securityRating: 4, availabilityRating: 4,
    notes: 'Swedish privacy-first resolver; ad blocking optional.'
  },
  {
    id: 'comodo', name: 'Comodo Secure DNS', primaryIpv4: '8.26.56.26', secondaryIpv4: '8.20.247.20',
    ipv6: [], doh: null, dot: null,
    website: 'https://www.comodo.com/secure-dns/', privacyPolicy: 'https://www.comodo.com/repository/docs/legal/Comodo_Privacy_Policy.pdf',
    company: 'Comodo', country: 'United States', jurisdiction: 'US',
    loggingPolicy: 'retains some', malwareBlocking: true, adBlocking: false, familyFiltering: false,
    dnssec: false, ecs: false, anycast: true, popCount: 15,
    privacyRating: 2, securityRating: 3, availabilityRating: 3,
    notes: 'Static estimate only, no DoH endpoint.'
  },
  {
    id: 'neustar', name: 'Neustar UltraDNS', primaryIpv4: '156.154.70.5', secondaryIpv4: '156.154.71.5',
    ipv6: ['2610:a1:1078::5', '2610:a1:1079::5'], doh: null, dot: null,
    website: 'https://www.home.neustar/dns', privacyPolicy: 'https://www.home.neustar/privacy-policy',
    company: 'Neustar', country: 'United States', jurisdiction: 'US',
    loggingPolicy: 'retains some', malwareBlocking: true, adBlocking: false, familyFiltering: false,
    dnssec: false, ecs: false, anycast: true, popCount: 20,
    privacyRating: 2, securityRating: 3, availabilityRating: 4,
    notes: 'Static estimate only, no DoH endpoint.'
  },
  {
    id: 'yandex', name: 'Yandex DNS', primaryIpv4: '77.88.8.8', secondaryIpv4: '77.88.8.1',
    ipv6: ['2a02:6b8::feed:0ff', '2a02:6b8:0:1::feed:0ff'],
    doh: 'https://common.dot.yandex.net/dns-query', dot: 'dot.yandex.net',
    website: 'https://dns.yandex.com', privacyPolicy: 'https://yandex.com/legal/confidential/',
    company: 'Yandex LLC', country: 'Russia', jurisdiction: 'RU',
    loggingPolicy: 'retains some', malwareBlocking: true, adBlocking: false, familyFiltering: false,
    dnssec: false, ecs: false, anycast: false, popCount: null,
    privacyRating: 2, securityRating: 3, availabilityRating: 3,
    notes: 'Also offers Safe and Family tiers.'
  },
  {
    id: 'alternate', name: 'Alternate DNS', primaryIpv4: '76.76.19.19', secondaryIpv4: '76.223.122.150',
    ipv6: [], doh: null, dot: null,
    website: 'https://alternate-dns.com', privacyPolicy: 'https://alternate-dns.com/privacy',
    company: 'Alternate DNS', country: 'United States', jurisdiction: 'US',
    loggingPolicy: 'none', malwareBlocking: false, adBlocking: false, familyFiltering: false,
    dnssec: false, ecs: false, anycast: true, popCount: 10,
    privacyRating: 4, securityRating: 2, availabilityRating: 3,
    notes: 'Static estimate only, no DoH endpoint.'
  },
  {
    id: 'safedns', name: 'SafeDNS', primaryIpv4: '195.46.39.39', secondaryIpv4: '195.46.39.40',
    ipv6: ['2a00:f480:1::39', '2a00:f480:2::40'],
    doh: 'https://doh.safedns.com/dns-query', dot: 'dot.safedns.com',
    website: 'https://www.safedns.com', privacyPolicy: 'https://www.safedns.com/privacy-policy',
    company: 'SafeDNS', country: 'Lithuania', jurisdiction: 'LT',
    loggingPolicy: 'retains some', malwareBlocking: true, adBlocking: true, familyFiltering: true,
    dnssec: false, ecs: false, anycast: true, popCount: 8,
    privacyRating: 3, securityRating: 4, availabilityRating: 3,
    notes: 'Cloud content filtering for families and businesses.'
  },
  {
    id: 'uncensoreddns', name: 'UncensoredDNS', primaryIpv4: '91.239.100.100', secondaryIpv4: '89.233.43.71',
    ipv6: ['2001:67c:28a4::', '2001:67c:28a4::1'], doh: null, dot: 'uncensoreddns.org',
    website: 'https://blog.uncensoreddns.org', privacyPolicy: 'https://blog.uncensoreddns.org/privacy/',
    company: 'UncensoredDNS', country: 'Denmark', jurisdiction: 'DK',
    loggingPolicy: 'none', malwareBlocking: false, adBlocking: false, familyFiltering: false,
    dnssec: true, ecs: false, anycast: false, popCount: null,
    privacyRating: 5, securityRating: 2, availabilityRating: 3,
    notes: 'Uncensored, no-logging resolver; static estimate (no DoH).'
  },
  {
    id: 'hurricane-electric', name: 'Hurricane Electric', primaryIpv4: '74.82.42.42', secondaryIpv4: '74.82.42.42',
    ipv6: ['2001:470:20::2'], doh: null, dot: null,
    website: 'https://dns.he.net', privacyPolicy: 'https://dns.he.net/privacy',
    company: 'Hurricane Electric', country: 'United States', jurisdiction: 'US',
    loggingPolicy: 'none', malwareBlocking: false, adBlocking: false, familyFiltering: false,
    dnssec: true, ecs: false, anycast: false, popCount: null,
    privacyRating: 4, securityRating: 2, availabilityRating: 4,
    notes: 'IPv6-friendly; static estimate (no DoH).'
  },
  {
    id: 'lumen', name: 'Level3 / Lumen (legacy)', primaryIpv4: '4.2.2.1', secondaryIpv4: '4.2.2.2',
    ipv6: [], doh: null, dot: null,
    website: 'https://www.lumen.com', privacyPolicy: 'https://www.lumen.com/en-us/about/legal/privacy.html',
    company: 'Lumen Technologies', country: 'United States', jurisdiction: 'US',
    loggingPolicy: 'retains some', malwareBlocking: false, adBlocking: false, familyFiltering: false,
    dnssec: false, ecs: false, anycast: true, popCount: 20,
    privacyRating: 2, securityRating: 2, availabilityRating: 3,
    notes: 'Legacy network resolver; static estimate (no DoH).'
  },
  {
    id: 'verisign', name: 'Verisign Public DNS', primaryIpv4: '64.6.64.6', secondaryIpv4: '64.6.65.6',
    ipv6: ['2620:74:1b::1:1', '2620:74:1c::2:2'], doh: null, dot: null,
    website: 'https://www.verisign.com/en_US/security-services/public-dns/index.xhtml',
    privacyPolicy: 'https://www.verisign.com/en_US/privacy/index.xhtml',
    company: 'Verisign', country: 'United States', jurisdiction: 'US',
    loggingPolicy: 'none', malwareBlocking: false, adBlocking: false, familyFiltering: false,
    dnssec: true, ecs: false, anycast: true, popCount: 10,
    privacyRating: 4, securityRating: 3, availabilityRating: 4,
    notes: 'No-logging resolver; static estimate (no DoH).'
  }
];

export function providerById(id: string): Provider | undefined {
  return PROVIDERS.find((p) => p.id === id);
}
