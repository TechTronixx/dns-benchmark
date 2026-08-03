import type { Provider } from '../engine/types';
import type { Platform } from '../utils/platform';

export interface GuideStep {
  title: string;
  body: string;
  time: string;
  command?: string;
}

export interface GuideDownload {
  label: string;
  filename: string;
  content: string;
  mime: string;
}

export interface SetupGuide {
  platform: Platform;
  title: string;
  intro: string;
  time: string;
  steps: GuideStep[];
  download?: GuideDownload;
}

function resolvConfContent(p: Provider): string {
  return `nameserver ${p.primaryIpv4}\nnameserver ${p.secondaryIpv4}\n# ${p.name}: ${p.website}\n# Enable DoT where supported (see provider docs).\n`;
}

export function buildDownload(p: Provider, platform: Platform): GuideDownload {
  const name = p.id.replace(/[^a-z0-9]+/gi, '-').toLowerCase();
  if (platform === 'linux') {
    return { label: 'Download resolv.conf', filename: `resolv-${name}.conf`, content: resolvConfContent(p), mime: 'text/plain' };
  }
  if (platform === 'windows') {
    const ps = `# Apply ${p.name} DNS on Windows\nGet-NetAdapter | ForEach-Object { Set-DnsClientServerAddress -InterfaceAlias $_.Name -ServerAddresses ${p.primaryIpv4},${p.secondaryIpv4} }\nWrite-Host "Done: ${p.name} DNS configured."\n`;
    return { label: 'Download PowerShell script', filename: `set-dns-${name}.ps1`, content: ps, mime: 'text/plain' };
  }
  if (platform === 'macos') {
    const sh = `#!/bin/sh\n# Apply ${p.name} DNS on macOS\nnetworksetup -setdnsservers Wi-Fi ${p.primaryIpv4} ${p.secondaryIpv4}\nnetworksetup -setdnsservers Ethernet ${p.primaryIpv4} ${p.secondaryIpv4}\necho "Done: ${p.name} DNS configured."\n`;
    return { label: 'Download shell script', filename: `set-dns-${name}.sh`, content: sh, mime: 'text/x-sh' };
  }
  return { label: 'Download settings note', filename: `dns-${name}.txt`, content: `Set Wi-Fi DNS to ${p.primaryIpv4} and ${p.secondaryIpv4} (${p.name}).`, mime: 'text/plain' };
}

export const GUIDES: SetupGuide[] = [
  {
    platform: 'windows',
    title: 'Windows 10 & 11',
    intro: 'Change your DNS in the built-in Settings app. No third-party software needed.',
    time: 'About 2 minutes',
    steps: [
      {
        title: 'Open network settings',
        body: 'Press Win + I, then click Network & Internet.',
        time: '15 sec',
      },
      {
        title: 'Open adapter properties',
        body: 'Click Advanced network settings → More network adapter options. Right-click your active connection → Properties.',
        time: '30 sec',
      },
      {
        title: 'Set IPv4 DNS',
        body: 'Select Internet Protocol Version 4 (TCP/IPv4) → Properties → Use the following DNS server addresses. Enter both values from the box above.',
        time: '30 sec',
      },
      {
        title: 'Set IPv6 (optional)',
        body: 'If your network uses IPv6, repeat the previous step for Internet Protocol Version 6 (TCP/IPv6). Otherwise skip this.',
        time: '20 sec',
      },
      {
        title: 'Verify it worked',
        body: 'Open Command Prompt (Win + R, type cmd, press Enter), then run the command below.',
        time: '20 sec',
        command: 'nslookup example.com'
      }
    ]
  },
  {
    platform: 'macos',
    title: 'macOS',
    intro: 'Set DNS servers through System Settings on macOS Ventura or later.',
    time: 'About 2 minutes',
    steps: [
      {
        title: 'Open network settings',
        body: 'Open System Settings → Network.',
        time: '15 sec',
      },
      {
        title: 'Select your connection',
        body: 'Click Wi-Fi or Ethernet, then click Details… (or the "i" button).',
        time: '15 sec',
      },
      {
        title: 'Add DNS servers',
        body: 'Click DNS, then the + button under DNS servers. Add each value from the box above.',
        time: '30 sec',
      },
      {
        title: 'Apply',
        body: 'Click OK, then Done.',
        time: '15 sec',
      },
      {
        title: 'Verify it worked',
        body: 'Open Terminal (Cmd + Space, type Terminal, press Enter), then run the command below.',
        time: '20 sec',
        command: 'nslookup example.com'
      }
    ]
  },
  {
    platform: 'linux',
    title: 'Linux (systemd-resolved)',
    intro: 'Use resolvectl on distros running systemd-resolved (Ubuntu, Debian, Fedora, Arch).',
    time: 'About 2 minutes',
    steps: [
      {
        title: 'Find your network link',
        body: 'Run the command below and note your active interface (eth0, wlan0, enp0s3…).',
        time: '15 sec',
        command: 'ip link'
      },
      {
        title: 'Set DNS for the link',
        body: 'Run the command below, replacing eth0 with the interface you found.',
        time: '20 sec',
      },
      {
        title: 'No systemd-resolved? Use resolv.conf',
        body: 'On older systems, write nameservers directly to /etc/resolv.conf instead.',
        time: '30 sec',
      },
      {
        title: 'Verify it worked',
        body: 'Run the command below to confirm the active DNS servers.',
        time: '20 sec',
        command: 'resolvectl status | grep "Current DNS"'
      }
    ]
  },
  {
    platform: 'android',
    title: 'Android',
    intro: 'Change DNS per Wi-Fi network on stock Android.',
    time: 'About 1 minute',
    steps: [
      {
        title: 'Open Wi-Fi settings',
        body: 'Open Settings → Network & internet → Wi-Fi.',
        time: '15 sec',
      },
      {
        title: 'Edit the network',
        body: 'Tap the pencil icon next to your network, then expand Advanced.',
        time: '20 sec',
      },
      {
        title: 'Set static DNS',
        body: 'Tap IP settings and choose Static. Enter DNS 1 and DNS 2 with the values from the box above.',
        time: '30 sec',
      },
      {
        title: 'Save',
        body: 'Tap Save. The network reconnects with the new DNS.',
        time: '10 sec',
      }
    ]
  }
];

export function buildGuide(p: Provider, platform: Platform): SetupGuide {
  const base = guideForPlatform(platform);
  const cmds = commandsFor(p, platform);
  return {
    ...base,
    steps: base.steps.map((s, i) => (cmds[i] ? { ...s, command: cmds[i] } : s)),
    download: buildDownload(p, platform)
  };
}

function commandsFor(p: Provider, platform: Platform): Array<string | undefined> {
  switch (platform) {
    case 'windows':
      return [undefined, undefined, undefined, undefined, 'nslookup example.com'];
    case 'macos':
      return [undefined, undefined, undefined, undefined, 'nslookup example.com'];
    case 'linux':
      return [
        undefined,
        `sudo resolvectl dns eth0 ${p.primaryIpv4} ${p.secondaryIpv4}`,
        `echo "nameserver ${p.primaryIpv4}\nnameserver ${p.secondaryIpv4}" | sudo tee /etc/resolv.conf`,
        undefined
      ];
    case 'android':
      return [];
  }
}

export function guideForPlatform(platform: Platform): SetupGuide {
  return GUIDES.find((g) => g.platform === platform) ?? GUIDES[0]!;
}
