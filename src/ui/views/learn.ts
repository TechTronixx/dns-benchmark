import { el } from '../dom';
import { EDUCATION, FAQS } from '../../data/education';
import type { EducationGroup, EducationSection } from '../../data/education';
import { expander } from '../components/expander';

const GROUP_ORDER: EducationGroup[] = ['basics', 'speed-privacy', 'choosing'];

const GROUP_TITLES: Record<EducationGroup, string> = {
  basics: 'Basics',
  'speed-privacy': 'Speed & privacy',
  choosing: 'Choosing'
};

const STARTERS: Array<{ label: string; hint: string; group: EducationGroup }> = [
  { label: 'I want faster internet', hint: 'Why speed matters and how to get it', group: 'speed-privacy' },
  { label: 'I want more privacy', hint: 'What to look for and how to pick', group: 'choosing' },
  { label: 'I\u2019m just curious', hint: 'What DNS actually is', group: 'basics' }
];

function topicContent(s: EducationSection): HTMLElement {
  const box = el('div', { class: 'prose' });
  for (const para of s.plain) box.appendChild(el('p', {}, [para]));
  if (s.do) box.appendChild(el('p', { class: 'learn-do' }, [s.do]));
  if (s.tech && s.tech.length > 0) {
    box.appendChild(
      expander('Technical details', () => {
        const tb = el('div', { class: 'prose' });
        for (const para of s.tech!) tb.appendChild(el('p', {}, [para]));
        return tb;
      })
    );
  }
  return box;
}

export function learnView(): HTMLElement {
  const root = el('div', { class: 'view learn-view' });
  root.appendChild(
    el('section', { class: 'hero' }, [
      el('h1', {}, ['Learn about DNS']),
      el('p', { class: 'hero-sub' }, [
        'Plain-language answers on what DNS is, why speed and privacy matter, and how to pick the right provider for you.'
      ])
    ])
  );

  const starter = el('div', { class: 'learn-starter', role: 'list' });
  for (const s of STARTERS) {
    starter.appendChild(
      el('button', { type: 'button', class: 'starter-btn', 'data-group': s.group, role: 'listitem' }, [
        el('span', { class: 'starter-label' }, [s.label]),
        el('span', { class: 'starter-hint' }, [s.hint])
      ])
    );
  }
  root.appendChild(starter);

  for (const g of GROUP_ORDER) {
    const items = EDUCATION.filter((s) => s.group === g);
    if (items.length === 0) continue;
    const section = el('section', { class: 'learn-group', 'data-group': g }, [
      el('h2', { class: 'learn-group-title' }, [GROUP_TITLES[g]])
    ]);
    const list = el('div', { class: 'learn-sections' });
    for (const s of items) list.appendChild(expander(s.title, () => topicContent(s)));
    section.appendChild(list);
    root.appendChild(section);
  }

  root.appendChild(el('h2', { class: 'faq-title' }, ['Frequently asked questions']));
  const faq = el('div', { class: 'faq' });
  for (const f of FAQS) {
    faq.appendChild(
      expander(f.q, () => {
        const box = el('div', { class: 'prose' });
        box.appendChild(el('p', {}, [f.a]));
        return box;
      })
    );
  }
  root.appendChild(faq);

  starter.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest('.starter-btn');
    if (!btn) return;
    const group = btn.getAttribute('data-group');
    const target = root.querySelector(`.learn-group[data-group="${group}"]`);
    if (!target) return;
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    target.classList.add('group-flash');
    setTimeout(() => target.classList.remove('group-flash'), 1600);
  });

  return root;
}
