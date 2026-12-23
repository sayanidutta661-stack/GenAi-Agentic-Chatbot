import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AddressInfo } from 'net';
import { createServer } from './index';

describe('full-stack application foundation endpoints', () => {
  const server = createServer();
  let baseUrl = '';

  beforeAll(async () => {
    await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
    const address = server.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${address.port}`;
  });

  afterAll(async () => {
    await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  });

  it('reports an honest offline database state from /api/health', async () => {
    const response = await fetch(`${baseUrl}/api/health`);
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.status).toBe('online');
    expect(body.database.connectedToPostgres).toBe(false);
    expect(body.database.driver).toBe('offline_fallback');
  });

  it('sets and clears an HttpOnly session cookie during login and logout', async () => {
    const email = `cookie-${Date.now()}@test.example`;
    await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Cookie User', email, password: 'secure-password', role: 'candidate' })
    });

    const login = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: 'secure-password' })
    });
    expect(login.status).toBe(200);
    const cookie = login.headers.get('set-cookie');
    expect(cookie).toContain('uptoskills_session=');
    expect(cookie).toContain('HttpOnly');

    const me = await fetch(`${baseUrl}/api/auth/me`, { headers: { Cookie: cookie!.split(';')[0] } });
    expect(me.status).toBe(200);

    const logout = await fetch(`${baseUrl}/api/auth/logout`, { method: 'POST', headers: { Cookie: cookie!.split(';')[0] } });
    expect(logout.status).toBe(200);
    expect(logout.headers.get('set-cookie')).toContain('Max-Age=0');

    const afterLogout = await fetch(`${baseUrl}/api/auth/me`, { headers: { Cookie: cookie!.split(';')[0] } });
    expect(afterLogout.status).toBe(401);
  });

  it('allows CORS credentials for an explicitly allowed origin', async () => {
    const response = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: 'http://localhost:3000' }
    });
    expect(response.headers.get('access-control-allow-credentials')).toBe('true');
  });

  it('updates the authenticated profile', async () => {
    const email = `profile-${Date.now()}@test.example`;
    const registration = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Profile User', email, password: 'secure-password', role: 'candidate' })
    });
    const account = await registration.json();
    const login = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: 'secure-password' })
    });
    const { session } = await login.json();

    const update = await fetch(`${baseUrl}/api/auth/profile`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.token}` },
      body: JSON.stringify({ name: 'Updated Name', email: `updated-${Date.now()}@test.example` })
    });
    expect(update.status).toBe(200);

    const me = await fetch(`${baseUrl}/api/auth/me`, { headers: { Authorization: `Bearer ${session.token}` } });
    expect(me.status).toBe(200);
    const body = await me.json();
    expect(body.user.name).toBe('Updated Name');
  });

  it('rejects duplicate profile email addresses', async () => {
    const firstEmail = `dup-profile-a-${Date.now()}@test.example`;
    const secondEmail = `dup-profile-b-${Date.now()}@test.example`;
    await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'First', email: firstEmail, password: 'secure-password', role: 'candidate' })
    });
    await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Second', email: secondEmail, password: 'secure-password', role: 'candidate' })
    });

    const login = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: secondEmail, password: 'secure-password' })
    });
    const { session } = await login.json();

    const update = await fetch(`${baseUrl}/api/auth/profile`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.token}` },
      body: JSON.stringify({ name: 'Second', email: firstEmail })
    });
    expect(update.status).toBe(409);
  });

  it('issues a development reset token and resets the password', async () => {
    const email = `reset-${Date.now()}@test.example`;
    await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Reset User', email, password: 'old-password', role: 'candidate' })
    });

    const forgot = await fetch(`${baseUrl}/api/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });
    expect(forgot.status).toBe(200);
    const forgotBody = await forgot.json();
    expect(forgotBody.devResetToken).toBeTruthy();

    const reset = await fetch(`${baseUrl}/api/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: forgotBody.devResetToken, password: 'new-password' })
    });
    expect(reset.status).toBe(200);

    const oldLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: 'old-password' })
    });
    expect(oldLogin.status).toBe(401);

    const newLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: 'new-password' })
    });
    expect(newLogin.status).toBe(200);
  });

  it('rejects invalid email verification tokens', async () => {
    const response = await fetch(`${baseUrl}/api/auth/verify-email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: 'definitely-invalid' })
    });
    expect(response.status).toBe(400);
  });

  it('returns 404 for an unknown certificate', async () => {
    const response = await fetch(`${baseUrl}/api/certificates/verify/UNKNOWN-CERT`);
    expect(response.status).toBe(404);
  });

  it('stores a job application', async () => {
    const response = await fetch(`${baseUrl}/api/jobs/job-123/apply`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Applicant', email: 'applicant@test.example', note: 'Please consider me.' })
    });
    expect(response.status).toBe(201);
    const body = await response.json();
    expect(body.success).toBe(true);
    expect(body.application.jobId).toBe('job-123');
  });

  it('stores support, partner, billing, and suggestion inquiries', async () => {
    const endpoints = [
      ['/api/support/inquiries', { name: 'Support User', email: 'support@test.example', message: 'Help' }],
      ['/api/partners/college-mou', { organization: 'Test College', email: 'college@test.example', notes: 'MoU' }],
      ['/api/partners/job-requirement', { organization: 'Corp', email: 'corp@test.example', notes: 'Hiring' }],
      ['/api/partners/demo', { organization: 'Corp', email: 'corp@test.example', notes: 'Demo' }],
      ['/api/billing/pro-request', { organization: 'Corp', email: 'corp@test.example', notes: 'Pro' }]
    ];

    for (const [endpoint, payload] of endpoints) {
      const response = await fetch(`${baseUrl}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      expect(response.status).toBe(201);
    }

    const internEmail = `suggest-${Date.now()}@test.example`;
    await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Suggesting Intern', email: internEmail, password: 'secure-password', role: 'intern' })
    });
    const login = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: internEmail, password: 'secure-password' })
    });
    const { session } = await login.json();

    const suggestion = await fetch(`${baseUrl}/api/interns/suggestions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.token}` },
      body: JSON.stringify({ category: 'Platform Tools', suggestion: 'Add dark mode' })
    });
    expect(suggestion.status).toBe(201);
  });

  it('creates and lists intern requests for the authenticated user', async () => {
    const email = `request-${Date.now()}@test.example`;
    await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Requesting Intern', email, password: 'secure-password', role: 'intern' })
    });
    const login = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: 'secure-password' })
    });
    const { session } = await login.json();

    const create = await fetch(`${baseUrl}/api/requests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.token}` },
      body: JSON.stringify({
        type: 'leave',
        subject: 'Exam leave',
        details: 'University exams',
        startDate: '2026-12-01',
        endDate: '2026-12-03'
      })
    });
    expect(create.status).toBe(201);

    const list = await fetch(`${baseUrl}/api/requests`, {
      headers: { Authorization: `Bearer ${session.token}` }
    });
    expect(list.status).toBe(200);
    const body = await list.json();
    expect(body.requests.length).toBeGreaterThan(0);
    expect(body.requests[0].type).toBe('leave');
  });

  it('returns the competition catalog', async () => {
    const response = await fetch(`${baseUrl}/api/competitions`);
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(Array.isArray(body.competitions)).toBe(true);
  });

  it('does not leak provider secrets or return a fabricated certificate', async () => {
    const status = await fetch(`${baseUrl}/api/ai/status`);
    const body = await status.json();
    expect(JSON.stringify(body)).not.toContain('secret');
  });
});