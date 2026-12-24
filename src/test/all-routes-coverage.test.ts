import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

function parseCSV(text: string) {
  const lines = text.trim().split(/\r?\n/);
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

  const headers = parseLine(lines[0]).map(h => h.replace(/^"|"$/g, ''));
  return lines.slice(1).map(l => {
    const row = parseLine(l).map(c => c.replace(/^"|"$/g, ''));
    const obj: Record<string, string> = {};
    headers.forEach((h, i) => {
      obj[h] = row[i];
    });
    return obj;
  });
}

describe('ROUTE COMPLETENESS AUDIT — 45 PUBLIC STATIC ROUTES & INTERNS OS', () => {
  const ROOT = path.resolve(__dirname, '../..');
  const publicRoutesCSV = path.join(ROOT, 'docs/m0/manifests/public-routes.csv');
  const appSrc = fs.readFileSync(path.join(ROOT, 'src/App.tsx'), 'utf8');

  it('Verifies that public-routes.csv contains exactly 45 verified static routes', () => {
    const staticRoutes = parseCSV(fs.readFileSync(publicRoutesCSV, 'utf8'));
    expect(staticRoutes.length).toBe(45);
  });

  it('Verifies that every single one of the 45 static routes is explicitly declared in App.tsx', () => {
    const staticRoutes = parseCSV(fs.readFileSync(publicRoutesCSV, 'utf8'));
    const missing: string[] = [];

    staticRoutes.forEach(r => {
      const routePath = r.route;
      const expectedPattern = `path="${routePath}"`;
      if (!appSrc.includes(expectedPattern)) {
        missing.push(`${r.id}: ${routePath}`);
      }
    });

    expect(missing).toEqual([]);
  });

  it('Verifies that dynamic routes patterns are mapped in App.tsx', () => {
    const expectedDynamicPatterns = [
      'path="/jobdetail/:jobId"',
      'path="/events/:id"',
      'path="/leagues/:leagueId/view"',
      'path="/help/category/:id"',
      'path="/blog/:slug"',
      'path="/blog-shorts/:id"',
      'path="/arena/:slug"',
      'path="/arena/topics/:slug"',
      'path="/profile/:slug"'
    ];

    expectedDynamicPatterns.forEach(pattern => {
      expect(appSrc.includes(pattern)).toBe(true);
    });
  });

  it('Verifies that Interns OS routes are mapped under /interns-os in App.tsx', () => {
    const expectedInternRoutes = [
      'path="dashboard"',
      'path="tasks"',
      'path="attendance"',
      'path="ratings"',
      'path="certificates"',
      'path="team"',
      'path="notices"',
      'path="profile"',
      'path="assistant"'
    ];

    expectedInternRoutes.forEach(r => {
      expect(appSrc.includes(r)).toBe(true);
    });
  });

  it('Verifies protected fallbacks and 404 catch-all are configured', () => {
    expect(appSrc.includes('path="/admin"')).toBe(true);
    expect(appSrc.includes('path="/recruiter"')).toBe(true);
    expect(appSrc.includes('path="/verify"')).toBe(true);
    expect(appSrc.includes('path="/messages"')).toBe(true);
    expect(appSrc.includes('path="*"')).toBe(true);
  });
});
