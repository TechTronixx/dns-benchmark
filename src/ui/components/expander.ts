import { el } from '../dom';
import { icon } from './icon';

export function expander(title: string, content: () => HTMLElement, opts: { open?: boolean; summaryClass?: string } = {}): HTMLElement {
  const body = el('div', { class: 'expander-body', hidden: opts.open ? '' : 'hidden' });
  body.appendChild(content());
  const caret = el('span', { class: 'expander-caret', 'aria-hidden': 'true' }, [icon('plus')]);
  const button = el(
    'button',
    {
      type: 'button',
      class: `expander-toggle ${opts.summaryClass ?? ''}`,
      'aria-expanded': opts.open ? 'true' : 'false'
    },
    [title, caret]
  );
  button.addEventListener('click', () => {
    const isOpen = body.hasAttribute('hidden');
    body.toggleAttribute('hidden', !isOpen);
    button.setAttribute('aria-expanded', String(isOpen));
  });
  const root = el('section', { class: 'expander' }, [button, body]);
  return root;
}
