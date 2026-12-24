import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import { getCanonicalTitle } from '../utils/pageTitles';

function parseCSV(text: string) {
  const clean = text.replace(/^\uFEFF/, '').trim();
  const lines = clean.split(/\r?\n/).filter(line => line.trim().length > 0);
  const parseLine = (line: string) => {
    const res: string[] = [];
    let cur = '';
    let inQ = false;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (c === '"') {
        inQ = !inQ;
      } else if (c === ',' && !inQ) {
        res.push(cur.trim());
        cur = '';
      } else {
        cur += c;
      }
    }
    res.push(cur.trim());
    return res;
  };

  const headers = parseLine(lines[0]).map(h => h.replace(/^["']|["']$/g, ''));
  return lines.slice(1).map(l => {
    const row = parseLine(l).map(c => c.replace(/^["']|["']$/g, ''));
    const obj: Record<string, string> = {};
    headers.forEach((h, i) => {
      obj[h] = row[i];
    });
    return obj;
  }).filter(r => r.route && r.route.length > 0);
}

describe('CANONICAL PAGE TITLES SYSTEM AUDIT', () => {
  const ROOT = path.resolve(__dirname, '../..');
  const publicRoutesCSV = path.join(ROOT, 'docs/m0/manifests/public-routes.csv');

  it('Matches canonical titles for all 45 public static routes in public-routes.csv', () => {
    const routes = parseCSV(fs.readFileSync(publicRoutesCSV, 'utf8'));
    expect(routes.length).toBe(45);

    routes.forEach(r => {
      const routePath = r.route;
      const expectedTitle = r.page_title;
      const actualTitle = getCanonicalTitle(routePath);
      expect(actualTitle, `Title mismatch for route ${routePath}`).toBe(expectedTitle);
    });
  });

  it('Resolves dynamic route patterns with contextual titles', () => {
    expect(getCanonicalTitle('/jobdetail/job-98432')).toBe('Job Details - job-98432 | Uptoskills');
    expect(getCanonicalTitle('/events/hackfest-2026')).toBe('Event Details - hackfest-2026 | Uptoskills');
    expect(getCanonicalTitle('/leagues/ai-fundamentals/view')).toBe('League Details: ai-fundamentals | Uptoskills');
    expect(getCanonicalTitle('/arena/topics/dynamic-programming')).toBe('Topic: Dynamic programming | UptoSkills Arena');
    expect(getCanonicalTitle('/arena/problem/two-sum')).toBe('Problem: Two sum | UptoSkills Arena');
    expect(getCanonicalTitle('/blog/land-your-dream-role')).toBe('Blog: Land your dream role | Uptoskills');
    expect(getCanonicalTitle('/blog-shorts/1794458447648657')).toBe('1794458447648657.mp4 | Uptoskills');
    expect(getCanonicalTitle('/verify/certificate/CERT-2026-904')).toBe('Verify Certificate - CERT-2026-904 | Uptoskills');
  });

  it('Resolves Interns OS workspace routes with consistent platform branding', () => {
    expect(getCanonicalTitle('/interns-os/dashboard')).toBe('Dashboard | UpToSkills Interns OS');
    expect(getCanonicalTitle('/interns-os/tasks')).toBe('Tasks & Proofs | UpToSkills Interns OS');
    expect(getCanonicalTitle('/interns-os/attendance')).toBe('Attendance & Leave | UpToSkills Interns OS');
    expect(getCanonicalTitle('/interns-os/ratings')).toBe('Mentor Ratings & Rubrics | UpToSkills Interns OS');
    expect(getCanonicalTitle('/interns-os/certificates')).toBe('Verified Certificates | UpToSkills Interns OS');
    expect(getCanonicalTitle('/interns-os/team')).toBe('Cohort Team & Standups | UpToSkills Interns OS');
    expect(getCanonicalTitle('/interns-os/assistant')).toBe('Interns OS AI Assistant | UpToSkills');
    expect(getCanonicalTitle('/interns-os/meetings')).toBe('Cohort Meetings & Syncs | UpToSkills Interns OS');
    expect(getCanonicalTitle('/interns-os/requests')).toBe('Intern Requests & Tickets | UpToSkills Interns OS');
    expect(getCanonicalTitle('/interns-os/social')).toBe('Social Hub & Community | UpToSkills Interns OS');
    expect(getCanonicalTitle('/interns-os/knowledge')).toBe('Intern Knowledge Base | UpToSkills Interns OS');
  });

  it('Resolves staff protected boundaries with clear authorization notices', () => {
    expect(getCanonicalTitle('/interns-os/intern-data')).toContain('Staff Authorization Required');
    expect(getCanonicalTitle('/interns-os/smart-import')).toContain('Staff Authorization Required');
    expect(getCanonicalTitle('/interns-os/hr-management')).toContain('Staff Authorization Required');
    expect(getCanonicalTitle('/interns-os/senior-tl/portal')).toContain('Staff Authorization Required');
    expect(getCanonicalTitle('/admin')).toBe('Protected Route - Authorization Required | Uptoskills');
    expect(getCanonicalTitle('/recruiter')).toBe('Protected Route - Authorization Required | Uptoskills');
  });

  it('Falls back to standard 404 title for unknown routes', () => {
    expect(getCanonicalTitle('/completely-unknown-page-route')).toBe('404 - Page Not Found | Uptoskills');
    expect(getCanonicalTitle('/random/nested/path/here')).toBe('404 - Page Not Found | Uptoskills');
  });

  it('Resolves dashboard, assistant, admin, and public auth recovery routes', () => {
    expect(getCanonicalTitle('/dashboard')).toBe('My Dashboard | Uptoskills');
    expect(getCanonicalTitle('/assistant')).toBe('UpToSkills AI Assistant | Uptoskills');
    expect(getCanonicalTitle('/admin/knowledge-base')).toBe('RAG Knowledge Base & Admin Console | Uptoskills');
    expect(getCanonicalTitle('/forgot-password')).toBe('Forgot Password | Uptoskills');
  });
});
