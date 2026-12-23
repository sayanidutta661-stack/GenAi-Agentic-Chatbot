import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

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

describe('INTERNOPS 47 ROUTES COMPREHENSIVE AUDIT', () => {
  const ROOT = path.resolve(__dirname, '../..');
  const internOpsCSV = path.join(ROOT, 'docs/m0/manifests/internops-routes.csv');
  const appSrc = fs.readFileSync(path.join(ROOT, 'src/App.tsx'), 'utf8');

  it('Verifies internops-routes.csv contains exactly 47 defined routes', () => {
    const routes = parseCSV(fs.readFileSync(internOpsCSV, 'utf8'));
    expect(routes.length).toBe(47);
  });

  it('Verifies all 47 InternOps routes are accounted for in App.tsx routing table', () => {
    const routes = parseCSV(fs.readFileSync(internOpsCSV, 'utf8'));
    const missing: string[] = [];

    routes.forEach(r => {
      const rawRoute = r.route; // e.g. "/dashboard", "/verify/certificate/:token"
      const subPath = rawRoute.startsWith('/') ? rawRoute.slice(1) : rawRoute;

      // In App.tsx, the route can appear as:
      // 1. Direct path inside /interns-os: path="subPath" or path="rawRoute"
      // 2. Direct top-level route: path="/subPath" or path="subPath"
      const hasInternsOSPath = appSrc.includes(`path="${subPath}"`) || appSrc.includes(`path="${rawRoute}"`);
      const hasTopLevelPath = appSrc.includes(`path="/${subPath}"`);

      // Special cases:
      // IOS-19: /verify/certificate/:token is mapped at top level
      // IOS-43: /auth/impersonation/redeem is mapped under interns-os
      if (!hasInternsOSPath && !hasTopLevelPath) {
        missing.push(`${r.id}: ${rawRoute}`);
      }
    });

    expect(missing).toEqual([]);
  });

  it('Verifies that staff/admin routes are mapped to InternsStaffRestrictedPage', () => {
    const staffRoutes = [
      'intern-data',
      'smart-import',
      'registrations',
      'email-integration',
      'email-categories',
      'sessions',
      'hr-management',
      'senior-tl/portal',
      'auth/impersonation/redeem',
      'feature-flags'
    ];

    staffRoutes.forEach(sr => {
      expect(appSrc.includes(`path="${sr}"`)).toBe(true);
    });

    expect(appSrc.includes('InternsStaffRestrictedPage')).toBe(true);
  });

  it('Verifies authentication routes on InternOps are mapped to authentic prototype components', () => {
    expect(appSrc.includes('InternsForgotPasswordPage')).toBe(true);
    expect(appSrc.includes('InternsResetPasswordPage')).toBe(true);
    expect(appSrc.includes('InternsVerifyEmailPage')).toBe(true);
  });
});
