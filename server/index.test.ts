import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AddressInfo } from 'net';
import { createServer } from './index';

describe('REST authentication and protected task endpoint', () => {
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

  it('rejects unauthenticated task reads and public attempts to register an admin', async () => {
    const taskResponse = await fetch(`${baseUrl}/api/tasks`);
    expect(taskResponse.status).toBe(401);

    const adminRegistration = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Attempted Admin', email: `blocked-${Date.now()}@test.example`, password: 'secure-password', role: 'admin' })
    });
    expect(adminRegistration.status).toBe(400);
  });

  it('registers, authenticates, serves an authenticated task collection, and revokes logout sessions', async () => {
    const email = `server-intern-${Date.now()}@test.example`;
    const registration = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Server Intern', email, password: 'secure-password', role: 'intern' })
    });
    expect(registration.status).toBe(201);
    const account = await registration.json();
    expect(account.user.passwordHash).toBeUndefined();

    const login = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: 'secure-password' })
    });
    expect(login.status).toBe(200);
    const { session } = await login.json();
    expect(session.role).toBe('intern');
    expect(session.name).toBe('Server Intern');

    const tasksResponse = await fetch(`${baseUrl}/api/tasks`, { headers: { Authorization: `Bearer ${session.token}` } });
    expect(tasksResponse.status).toBe(200);
    expect((await tasksResponse.json()).tasks).toEqual([]);

    const logout = await fetch(`${baseUrl}/api/auth/logout`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${session.token}` }
    });
    expect(logout.status).toBe(200);
    const afterLogout = await fetch(`${baseUrl}/api/tasks`, { headers: { Authorization: `Bearer ${session.token}` } });
    expect(afterLogout.status).toBe(401);
  });
});
