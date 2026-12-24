import { afterEach, describe, expect, it } from 'vitest';
import fs from 'fs';
import path from 'path';
import { db } from '../services/databaseService';
import { apiClient } from '../services/apiClient';
import { getPostLoginDestination } from '../services/authRouting';
import { isSessionAuthorized } from '../components/common/ProtectedRoute';

describe('public entry and authentication flow', () => {
  afterEach(() => db.logout());

  it('starts at the public UpToSkills homepage and links new visitors to registration', () => {
    const root = path.resolve(__dirname, '../..');
    const app = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8');
    const home = fs.readFileSync(path.join(root, 'src/pages/public/HomePage.tsx'), 'utf8');
    expect(app).toMatch(/<Route path="\/" element={<HomePage\s*\/>} \/>/);
    expect(app).toContain('path="/register" element={<RegisterPage />}');
    expect(app).toContain('path="/login" element={<LoginPage />}');
    expect(home).toContain('<Link to="/register">');
  });

  it('registers without creating a session, logs in, restores the intended route, and logs out fully', () => {
    const email = `flow-${Date.now()}@example.test`;
    const registration = db.registerUser('Flow Test', email, 'secure-password', 'candidate');
    expect(registration.success).toBe(true);
    expect(db.getActiveSession()).toBeNull();

    const login = db.authenticate(email, 'secure-password');
    expect(login.success).toBe(true);
    expect(db.getActiveSession()?.userId).toBe(registration.user?.id);
    expect(getPostLoginDestination(login.session?.role, { pathname: '/dashboard', search: '?tab=jobs' })).toBe('/dashboard?tab=jobs');

    db.logout();
    expect(db.getActiveSession()).toBeNull();
    expect(getPostLoginDestination('intern')).toBe('/interns-os/dashboard');
    expect(getPostLoginDestination('candidate')).toBe('/dashboard');
    expect(getPostLoginDestination('admin')).toBe('/admin/knowledge-base');
    expect(getPostLoginDestination('candidate', { pathname: '//outside.example' })).toBe('/dashboard');
    expect(getPostLoginDestination('candidate', { pathname: '/\\outside.example' })).toBe('/dashboard');
  });

  it('protects dashboard roles and isolates each intern task and request', () => {
    expect(isSessionAuthorized(undefined)).toBe(false);
    expect(isSessionAuthorized('candidate', 'intern')).toBe(false);
    expect(isSessionAuthorized('intern', 'intern')).toBe(true);
    expect(isSessionAuthorized('admin', 'intern')).toBe(true);

    const suffix = Date.now();
    const first = db.registerUser('First Intern', `first-${suffix}@example.test`, 'secure-password', 'intern').user!;
    const second = db.registerUser('Second Intern', `second-${suffix}@example.test`, 'secure-password', 'intern').user!;
    const firstTaskId = `OWN-${suffix}`;
    const secondTaskId = `OWN-OTHER-${suffix}`;
    db.assignTask({ id: firstTaskId, internId: first.internId!, title: 'First task', description: '', domain: 'Test', status: 'pending', deadline: '2026-12-31' });
    db.assignTask({ id: secondTaskId, internId: second.internId!, title: 'Second task', description: '', domain: 'Test', status: 'pending', deadline: '2026-12-31' });

    db.authenticate(first.email, 'secure-password');
    expect(apiClient.getTasks().map(task => task.id)).toEqual([firstTaskId]);
    expect(apiClient.getTasks(second.internId)).toEqual([]);
    expect(apiClient.submitTaskProof(secondTaskId, 'https://github.com/user/pr', 'not yours').success).toBe(false);
    expect(apiClient.createRequest(second.internId!, 'Spoofed name', 'leave', 'not yours')).toBeNull();

    const ownRequest = apiClient.createRequest(first.internId!, 'Ignored name', 'leave', 'My request');
    expect(ownRequest?.internName).toBe('First Intern');
    expect(apiClient.getRequests().map(request => request.internId)).toEqual([first.internId]);
  });
});
