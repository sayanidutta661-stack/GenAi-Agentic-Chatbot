import React from 'react';
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { OfficialResourcesSection, officialResources } from '../components/common/OfficialResourcesSection';

const expectedResources = [
  ['UpToSkills Official Website', 'https://uptoskills.com', 'Open Website'],
  ['Interns OS Official Portal', 'https://internops.uptoskills.com/', 'Open Website'],
  ['Leagues Registration', 'https://forms.gle/HAtt99ujxEHPcW2V8', 'Open Form'],
  ['AI Assessment', 'https://forms.gle/3F8YNCdVxeRc1AuF6', 'Open Form']
];

describe('official UpToSkills resources', () => {
  it('renders the four official destinations with safe new-tab link attributes', () => {
    const html = renderToStaticMarkup(React.createElement(OfficialResourcesSection));

    expectedResources.forEach(([title, href, action]) => {
      const resource = officialResources.find(item => item.title === title);
      expect(resource?.href).toBe(href);
      expect(resource?.action).toBe(action);
      expect(html).toContain(`href="${href}"`);
      expect(html).toContain(`target="_blank"`);
      expect(html).toContain(`rel="noopener noreferrer"`);
      expect(html).toContain(title);
    });
  });

  it('places the resources section on both existing dashboard components', () => {
    const publicDashboard = readFileSync(new URL('../pages/public/UserDashboardPage.tsx', import.meta.url), 'utf8');
    const internsDashboard = readFileSync(new URL('../pages/interns-os/InternsDashboardPage.tsx', import.meta.url), 'utf8');
    expect(publicDashboard).toContain('<OfficialResourcesSection />');
    expect(internsDashboard).toContain('<OfficialResourcesSection variant="interns" />');
  });
});
