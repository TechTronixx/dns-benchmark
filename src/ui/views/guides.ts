import { el } from '../dom';
import { getState } from '../../state/store';
import { providerById } from '../../data/providers';
import { GUIDES, buildGuide, buildDownload } from '../../data/setup-guides';
import { downloadBlob } from '../../utils/download';
import { navigate } from '../router';
import { icon } from '../components/icon';
import type { Provider } from '../../engine/types';
import type { Platform } from '../../utils/platform';

function copyRow(code: string, label: string): HTMLElement {
  const copyLabel = el('span', {}, [label]);
  const row = el('div', { class: 'cmd-row' }, [
    el('code', { class: 'cmd' }, [code]),
    el('button', { type: 'button', class: 'btn btn-sm', 'data-copy': code }, [icon('copy'), copyLabel])
  ]);
  row.querySelector('button')!.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(code);
      copyLabel.textContent = 'Copied';
      setTimeout(() => (copyLabel.textContent = label), 1500);
    } catch {
      /* clipboard unavailable */
    }
  });
  return row;
}

export function guidesView(): HTMLElement {
  const root = el('div', { class: 'view guides-view' });
  const { platform, ranked } = getState();
  const defaultProvider: Provider | undefined =
    ranked?.[0]?.provider ?? providerById('cloudflare') ?? providerById('quad9');

  const hero = el('section', { class: 'hero' }, [
    el('h1', {}, ['Setup guides']),
    el('p', { class: 'hero-sub' }, [
      `Your OS was detected as ${platform}. Follow the steps for your platform, then verify.`
    ])
  ]);
  root.appendChild(hero);

  const platformTabs = el('div', { class: 'tabs', role: 'tablist', 'aria-label': 'Choose your OS' });
  const guideContainer = el('div', { class: 'guide-container' });

  const renderGuide = (plat: Platform) => {
    const p = defaultProvider ?? providerById('cloudflare')!;
    const guide = buildGuide(p, plat);
    const download = guide.download ?? buildDownload(p, plat);

    const box = el('div', { class: 'guide' }, [
      el('h2', {}, [guide.title]),
      el('p', { class: 'guide-intro' }, [guide.intro]),
      el('p', { class: 'guide-time' }, [icon('clock'), guide.time]),
      el('p', { class: 'guide-provider' }, [`DNS values for ${p.name}: ${p.primaryIpv4} and ${p.secondaryIpv4}`])
    ]);

    const ol = el('ol', { class: 'guide-steps' });
    guide.steps.forEach((step, i) => {
      const li = el('li', {}, [
        el('div', { class: 'step-head' }, [
          el('strong', { class: 'step-title' }, [step.title]),
          el('span', { class: 'step-time' }, [step.time])
        ]),
        el('span', { class: 'guide-body' }, [step.body])
      ]);
      if (step.command) li.appendChild(copyRow(step.command, 'Copy command'));
      ol.appendChild(li);
    });
    box.appendChild(ol);

    const actions = el('div', { class: 'guide-actions' });

    const downloadBtn = el(
      'button',
      { type: 'button', class: 'btn btn-primary', 'data-download': download.filename },
      [icon('download'), download.label]
    );
    downloadBtn.addEventListener('click', () => {
      downloadBlob(download.filename, download.content, download.mime);
    });
    actions.appendChild(downloadBtn);

    const switchBtn = el('button', { type: 'button', class: 'btn', 'data-go': 'bench' }, [
      ranked ? 'Switch provider' : 'Pick a different provider'
    ]);
    switchBtn.addEventListener('click', () => navigate('#/'));
    actions.appendChild(switchBtn);

    box.appendChild(actions);

    guideContainer.replaceChildren(box);
  };

  for (const g of GUIDES) {
    const tab = el(
      'button',
      {
        type: 'button',
        role: 'tab',
        class: 'tab',
        'aria-selected': g.platform === platform ? 'true' : 'false',
        'data-plat': g.platform
      },
      [g.title]
    );
    tab.addEventListener('click', () => {
      platformTabs.querySelectorAll('.tab').forEach((t) => t.setAttribute('aria-selected', 'false'));
      tab.setAttribute('aria-selected', 'true');
      renderGuide(g.platform);
    });
    platformTabs.appendChild(tab);
  }

  root.appendChild(platformTabs);
  root.appendChild(guideContainer);
  renderGuide(platform);
  return root;
}
