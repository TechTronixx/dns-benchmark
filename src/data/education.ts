export type EducationGroup = 'basics' | 'speed-privacy' | 'choosing';

export interface EducationSection {
  id: string;
  title: string;
  group: EducationGroup;
  plain: string[];
  tech?: string[];
  do?: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

export const EDUCATION: EducationSection[] = [
  {
    id: 'what-is-dns',
    title: 'What is DNS?',
    group: 'basics',
    plain: [
      'DNS is the phonebook of the internet. It turns names you type, like example.com, into the numeric addresses computers use to find each other.',
      'Every time you open a site, your device asks a DNS resolver to look up the address. The speed of that lookup, and how much of it is logged, depends on which resolver you use.'
    ],
    tech: [
      'The Domain Name System is a distributed, hierarchical database. A recursive resolver walks the tree from the root zone down to the authoritative server for a domain, caching answers along the way.'
    ],
    do: 'Run the benchmark on this page to see which resolvers answer fastest from your location.'
  },
  {
    id: 'dns-vs-vpn',
    title: 'DNS vs VPN',
    group: 'basics',
    plain: [
      'A VPN encrypts and reroutes all of your traffic through a server, hiding your IP address and location from the sites you visit.',
      'DNS only translates names to addresses. A privacy-respecting resolver hides your DNS queries from your ISP, but it does not hide the rest of your traffic. They solve different problems and work well together.'
    ],
    tech: [
      'A VPN creates an encrypted tunnel for all application traffic and changes your apparent IP address. Encrypted DNS (DoH/DoT) protects only the name lookup step. Using both gives you full-traffic privacy plus resolver privacy.'
    ],
    do: 'Use a VPN for hiding your traffic, and a privacy-respecting DNS for faster, private lookups. You can combine both.'
  },
  {
    id: 'why-speed',
    title: 'Why DNS speed matters',
    group: 'speed-privacy',
    plain: [
      'Every site you load starts with a DNS lookup, so a slow resolver adds delay to page loads, video calls, and gaming.',
      'A fast resolver with servers near you can save tens of milliseconds per lookup, and that adds up across hundreds of lookups per session.'
    ],
    tech: [
      'Anycast runs the same resolver from many locations, so your query is answered by the nearest node. Proximity and network quality, not raw server power, drive lookup latency.'
    ],
    do: 'Run the benchmark and switch to the fastest resolver for your location.'
  },
  {
    id: 'dns-vs-isp',
    title: 'DNS vs your ISP\u2019s DNS',
    group: 'speed-privacy',
    plain: [
      'By default, your ISP supplies your DNS. That resolver may be slow, may log what you look up, and may block or redirect domains.',
      'A public resolver gives you a choice: faster lookups, optional filtering, encrypted DNS, and a published privacy policy.'
    ],
    tech: [
      'ISP resolvers are often centralized and may apply national filtering or logging. Public resolvers compete on speed, privacy, and filtering, and many publish their retention policies.'
    ],
    do: 'Check your current resolver against the public options on this page, then decide if a switch is worth it.'
  },
  {
    id: 'what-is-doh',
    title: 'What is DNS over HTTPS (DoH)?',
    group: 'speed-privacy',
    plain: [
      'DNS over HTTPS sends your DNS queries inside the same encrypted connection your browser already uses for websites.',
      'That stops your ISP and anyone on the network from reading or tampering with what you look up.'
    ],
    tech: [
      'DoH wraps DNS queries in HTTPS traffic on port 443, so they look like ordinary web traffic. This encryption keeps lookups private and hard for networks to block selectively.'
    ],
    do: 'Prefer a provider that supports DoH. The ranking table flags which ones do.'
  },
  {
    id: 'what-is-dot',
    title: 'What is DNS over TLS (DoT)?',
    group: 'speed-privacy',
    plain: [
      'DNS over TLS encrypts DNS queries over a dedicated secure connection instead of inside web traffic.',
      'It gives the same privacy as DoH but uses a dedicated port that networks can recognize and block more easily.'
    ],
    tech: [
      'DoT runs DNS over a TLS connection on port 853. It is simpler to implement than DoH, but the well-known port makes it easier to filter at the network level.'
    ],
    do: 'Use DoT if your device or router supports it easily. DoH and DoT are both far better than plain DNS.'
  },
  {
    id: 'what-is-dnssec',
    title: 'What is DNSSEC?',
    group: 'speed-privacy',
    plain: [
      'DNSSEC is a digital signature for DNS. It lets your device verify that the answer it received is genuine and was not swapped by an attacker.',
      'It defends against spoofing, where a fake answer sends you to the wrong site.'
    ],
    tech: [
      'DNSSEC cryptographically signs DNS records so resolvers and clients can verify answers. It builds a chain of trust from the root zone down to individual domains, stopping spoofing and cache poisoning.'
    ],
    do: 'Choose a provider that supports DNSSEC. The feature comparison table shows which do.'
  },
  {
    id: 'what-to-look-for',
    title: 'What to look for in a provider',
    group: 'choosing',
    plain: [
      'A good DNS provider balances speed, privacy, and security. Look for encrypted DNS, a clear logging policy, DNSSEC, and servers close to you.',
      'Faster DNS helps, but it does not make a slow internet fast. Bandwidth and the site\u2019s own servers matter more. And public DNS is not automatically less private: many public resolvers log less than your ISP does.'
    ],
    tech: [
      'Compare anycast coverage, jurisdiction, logging retention, DNSSEC, ECS, and filtering options. Each provider publishes a policy, and the comparison table summarizes the differences.'
    ],
    do: 'Use the feature comparison table to weigh providers on the things you care about.'
  },
  {
    id: 'pick-a-provider',
    title: 'Which DNS should I pick?',
    group: 'choosing',
    plain: [
      'There is no single best DNS for everyone. For raw speed, pick the fastest result in your benchmark. For privacy, choose a provider with no logs and encrypted DNS. For family safety, pick one with filtering built in.',
      'Try a provider for a few days and compare the feel. If a site breaks or loads slower, switch back or pick another.'
    ],
    tech: [
      'Match the provider to your priorities: malware blocking and DNSSEC for security, minimal logging and strong jurisdiction for privacy, family filtering for home use. The recommendation list does this mapping for you.'
    ],
    do: 'Run the benchmark, then apply the recommendation that matches your priority.'
  }
];

export const FAQS: FaqItem[] = [
  {
    q: 'What exactly does this benchmark measure?',
    a: 'It measures the round-trip time of an encrypted DNS-over-HTTPS query to each provider\'s servers, labeled "encrypted DNS query round-trip (ms)". This reflects network proximity and connection quality, a reliable proxy for perceived resolution speed.'
  },
  {
    q: 'Why can\'t it measure my DNS over UDP directly?',
    a: 'Browsers have no API for sending raw DNS-over-UDP or DNS-over-TLS packets. DoH round-trips are the closest browser-only measurement of resolver latency.'
  },
  {
    q: 'Is my data collected?',
    a: 'No. No personal information is collected, no IP addresses are stored, and no analytics or tracking scripts run. Benchmarking happens entirely in your browser.'
  },
  {
    q: 'Will changing DNS break anything?',
    a: 'Rarely. Some networks or captive portals need the provider\'s DNS to function. If you have issues, revert to "automatic" DNS.'
  },
  {
    q: 'Where do I start?',
    a: 'Run the benchmark, then pick a provider from the Choosing section above. The recommendations on the Results page do the matching for you.'
  }
];
