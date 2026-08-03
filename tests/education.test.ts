import { describe, it, expect } from 'vitest';
import { EDUCATION, FAQS } from '../src/data/education';
import type { EducationGroup } from '../src/data/education';

describe('education content', () => {
  it('has unique ids', () => {
    const ids = EDUCATION.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('has plain text in every section', () => {
    for (const s of EDUCATION) expect(s.plain.join('').length).toBeGreaterThan(20);
  });
  it('assigns every section a valid group', () => {
    const groups: EducationGroup[] = ['basics', 'speed-privacy', 'choosing'];
    for (const s of EDUCATION) expect(groups).toContain(s.group);
  });
  it('covers all three groups', () => {
    const covered = new Set(EDUCATION.map((s) => s.group));
    expect(covered.size).toBe(3);
  });
  it('covers the required topics', () => {
    const ids = EDUCATION.map((s) => s.id);
    for (const id of ['what-is-dns', 'dns-vs-vpn', 'why-speed', 'dns-vs-isp', 'what-is-doh', 'what-is-dot', 'what-is-dnssec', 'what-to-look-for', 'pick-a-provider']) {
      expect(ids).toContain(id);
    }
  });
  it('has exactly 5 FAQ items', () => {
    expect(FAQS.length).toBe(5);
    for (const f of FAQS) {
      expect(f.q.length).toBeGreaterThan(5);
      expect(f.a.length).toBeGreaterThan(20);
    }
  });
});
