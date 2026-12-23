/**
 * Real REST API Server for UpToSkills & UpToSkills Interns OS.
 *
 * Provides:
 * - PostgreSQL integration with automatic schema migration
 * - Health and diagnostic telemetry endpoints
 * - Authentication and role-aware authorization (/api/auth/*)
 * - Intern tasks and proof submissions
 * - Server-side, provider-independent AI gateway (/api/ai/*)
 *
 * Security notes:
 * - Passwords use scrypt with per-user salts. Legacy toy hashes are verified
 *   once and transparently upgraded on successful login.
 * - Session tokens are cryptographically random and stored hashed at rest.
 * - CORS is allowlist-only. JSON bodies and all API routes are rate limited.
 * - Provider API keys never leave the server.
 */

import http from 'http';
import { postgresService } from './db/postgres';
export { postgresService } from './db/postgres';
import { AIRouter, createDefaultAIRouter } from './ai/router';
import { buildSystemPrompt, EvidenceItem } from './ai/prompts';
import {
  HttpError,
  RateLimiter,
  applySecurityHeaders,
  cleanString,
  generateId,
  generateSessionToken,
  buildSessionCookie,
  clearSessionCookie,
  getClientIp,
  getCorsHeaders,
  hashPassword,
  hashSessionToken,
  isHttpUrl,
  isValidEmail,
  normalizeEmail,
  parseCookies,
  readJsonBody,
  SESSION_COOKIE_NAME,
  verifyPassword
} from './security';

const PORT = parseInt(process.env.PORT || '5000', 10);

const SESSION_TTL_MS = Number(process.env.SESSION_TTL_MS) > 0
  ? Number(process.env.SESSION_TTL_MS)
  : 7 * 24 * 60 * 60 * 1000;

// In-memory fallback database for server-side persistence when PostgreSQL is not configured.
interface ServerState {
  users: Map<string, any>;
  sessions: Map<string, any>;
  tasks: Map<string, any>;
  passwordResetTokens: Map<string, any>;
  emailVerificationTokens: Map<string, any>;
  certificates: Map<string, any>;
  applications: Map<string, any>;
  inquiries: Map<string, any>;
  requests: Map<string, any>;
  competitions: Map<string, any>;
}

const state: ServerState = {
  users: new Map(),
  sessions: new Map(),
  tasks: new Map(),
  passwordResetTokens: new Map(),
  emailVerificationTokens: new Map(),
  certificates: new Map(),
  applications: new Map(),
  inquiries: new Map(),
  requests: new Map(),
  competitions: new Map()
};

// Module-level limiters survive across requests but are scoped per server process.
const globalLimiter = new RateLimiter();
const authLimiter = new RateLimiter();
const aiLimiter = new RateLimiter();

function sendJson(
  res: http.ServerResponse,
  statusCode: number,
  data: unknown,
  extraHeaders: Record<string, string> = {}
): void {
  if (res.headersSent) return;
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders
  });
  res.end(JSON.stringify(data));
}

function sessionForClient(session: any, rawToken?: string): any {
  if (!session) return null;
  const { token: _storedToken, ...rest } = session;
  return rawToken ? { ...rest, token: rawToken } : rest;
}

async function resolveSession(rawToken: string): Promise<any | null> {
  if (!rawToken || typeof rawToken !== 'string') return null;

  const tokenHash = hashSessionToken(rawToken);
  let session = state.sessions.get(tokenHash);

  if (!session) {
    const rows = await postgresService.query(
      'SELECT * FROM sessions WHERE token = $1 AND expires_at > NOW()',
      [tokenHash]
    );
    if (rows?.length) session = rows[0];
  }

  // Backward compatibility for sessions issued before token hashing existed.
  if (!session) {
    const legacyRows = await postgresService.query(
      'SELECT * FROM sessions WHERE token = $1 AND expires_at > NOW()',
      [rawToken]
    );
    if (legacyRows?.length) session = legacyRows[0];
  }

  const expiry = session?.expiresAt ?? session?.expires_at;
  if (!session || !Number.isFinite(Date.parse(expiry)) || Date.parse(expiry) <= Date.now()) {
    state.sessions.delete(tokenHash);
    if (session) {
      await postgresService.query('DELETE FROM sessions WHERE token = $1 OR token = $2', [tokenHash, rawToken]);
    }
    return null;
  }

  return session;
}

function bearerToken(req: http.IncomingMessage): string | null {
  const header = req.headers.authorization;
  if (!header || typeof header !== 'string') return null;
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : null;
}

function authToken(req: http.IncomingMessage): string | null {
  const bearer = bearerToken(req);
  if (bearer) return bearer;
  const cookies = parseCookies(req.headers.cookie);
  return cookies[SESSION_COOKIE_NAME] || null;
}

function userPublic(user: any): any {
  if (!user) return null;
  const { password_hash, passwordHash, ...rest } = user;
  return rest;
}

function normalizeChatMessages(raw: unknown): Array<{ role: 'user' | 'assistant'; content: string }> {
  if (!Array.isArray(raw) || raw.length === 0) {
    throw new HttpError(400, 'messages must be a non-empty array.', 'invalid_messages');
  }
  if (raw.length > 20) {
    throw new HttpError(400, 'At most 20 conversation messages are allowed.', 'too_many_messages');
  }

  const messages: Array<{ role: 'user' | 'assistant'; content: string }> = [];
  let totalChars = 0;

  for (const item of raw) {
    if (!item || typeof item !== 'object') {
      throw new HttpError(400, 'Each message must be an object.', 'invalid_message');
    }
    const role = (item as any).role;
    const content = (item as any).content;
    if (role !== 'user' && role !== 'assistant') {
      throw new HttpError(400, 'Message role must be "user" or "assistant".', 'invalid_message_role');
    }
    if (typeof content !== 'string' || content.trim().length === 0) {
      throw new HttpError(400, 'Message content must be a non-empty string.', 'invalid_message_content');
    }
    if (content.length > 6000) {
      throw new HttpError(400, 'Each message must be 6000 characters or fewer.', 'message_too_long');
    }
    totalChars += content.length;
    messages.push({ role, content: content.trim() });
  }

  if (totalChars > 24000) {
    throw new HttpError(400, 'Conversation is too long.', 'conversation_too_long');
  }
  if (messages[messages.length - 1].role !== 'user') {
    throw new HttpError(400, 'The final message must be from the user.', 'last_message_not_user');
  }

  return messages;
}

function normalizeEvidence(raw: unknown): EvidenceItem[] {
  if (raw === undefined || raw === null) return [];
  if (!Array.isArray(raw)) {
    throw new HttpError(400, 'evidence must be an array when provided.', 'invalid_evidence');
  }

  return raw.slice(0, 6).map((item, index) => {
    if (!item || typeof item !== 'object') {
      throw new HttpError(400, `Evidence item ${index + 1} must be an object.`, 'invalid_evidence_item');
    }
    const value = item as Record<string, unknown>;
    const title = cleanString(value.title, 200, 1);
    const excerpt = cleanString(value.excerpt, 2000, 1);
    if (!title || !excerpt) {
      throw new HttpError(400, 'Each evidence item requires a title and excerpt.', 'invalid_evidence_item');
    }
    if (value.sourceUrl !== undefined && value.sourceUrl !== '' && !isHttpUrl(value.sourceUrl, 500)) {
      throw new HttpError(400, 'Evidence sourceUrl must be a valid http(s) URL.', 'invalid_evidence_url');
    }
    return {
      title,
      excerpt,
      sourceUrl: typeof value.sourceUrl === 'string' && value.sourceUrl ? value.sourceUrl : undefined,
      section: cleanString(value.section, 150) || undefined,
      docId: cleanString(value.docId, 150) || undefined,
      chunkId: cleanString(value.chunkId, 150) || undefined
    };
  });
}

export interface ServerOptions {
  aiRouter?: AIRouter;
}

export function createServer(options: ServerOptions = {}): http.Server {
  const aiRouter = options.aiRouter ?? createDefaultAIRouter();

  const server = http.createServer(async (req, res) => {
    applySecurityHeaders(res);
    const corsHeaders = getCorsHeaders(req.headers.origin);
    for (const [key, value] of Object.entries(corsHeaders)) {
      res.setHeader(key, value);
    }

    const parsedUrl = new URL(req.url || '/', 'http://localhost');
    const pathname = parsedUrl.pathname || '/';
    const method = req.method || 'GET';

    try {
      // CORS preflight. A disallowed origin receives no allow header.
      if (method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
      }

      const ip = getClientIp(req);
      const globalLimit = globalLimiter.check(`global:${ip}`, 240, 60_000);
      if (!globalLimit.allowed) {
        return sendJson(res, 429, {
          success: false,
          error: 'Too many requests. Please retry shortly.',
          code: 'rate_limited'
        }, { 'Retry-After': String(globalLimit.retryAfterSeconds) });
      }

      // 1. Health & PostgreSQL Status Check
      if (pathname === '/api/health' || pathname === '/api/status') {
        const pgStatus = await postgresService.checkConnection();
        return sendJson(res, 200, {
          status: 'online',
          uptime: process.uptime(),
          timestamp: new Date().toISOString(),
          database: {
            driver: pgStatus.driver,
            connectedToPostgres: pgStatus.connected,
            databaseUrlConfigured: pgStatus.databaseUrlConfigured,
            latencyMs: pgStatus.latencyMs,
            error: pgStatus.error ? 'PostgreSQL unavailable' : undefined
          },
          counts: {
            users: state.users.size,
            sessions: state.sessions.size,
            tasks: state.tasks.size
          }
        });
      }

      // 2. AI Gateway: provider-independent status (no secrets ever returned)
      if ((pathname === '/api/ai/status' || pathname === '/api/ai/providers') && method === 'GET') {
        const providers = aiRouter.listStatus();
        const configured = providers.filter(provider => provider.configured);
        return sendJson(res, 200, {
          success: true,
          mode: configured.length > 0 ? 'live-llm' : 'local-verified',
          configuredProviders: configured.length,
          providers,
          zeroCostPolicy: 'Only free-tier or local providers are enabled. OpenRouter usage is restricted to :free models.',
          note: 'Provider credentials remain server-side. This endpoint never returns API keys.'
        });
      }

      // 3. AI Gateway: grounded chat with bounded retry and fallback
      if (pathname === '/api/ai/chat' && method === 'POST') {
        const aiLimit = aiLimiter.check(`ai:${ip}`, 30, 60_000);
        if (!aiLimit.allowed) {
          return sendJson(res, 429, {
            success: false,
            error: 'AI request limit reached. Please retry shortly.',
            code: 'rate_limited'
          }, { 'Retry-After': String(aiLimit.retryAfterSeconds) });
        }

        const body = await readJsonBody(req) as Record<string, unknown>;
        const assistant = body.assistant;
        if (assistant !== 'public' && assistant !== 'interns_os') {
          return sendJson(res, 400, {
            success: false,
            error: 'assistant must be "public" or "interns_os".',
            code: 'invalid_assistant'
          });
        }

        let session: any = null;
        if (assistant === 'interns_os') {
          const token = authToken(req);
          if (!token) {
            return sendJson(res, 401, {
              success: false,
              error: 'Interns OS AI requires an authenticated intern session.',
              code: 'authentication_required'
            });
          }
          session = await resolveSession(token);
          if (!session) {
            return sendJson(res, 401, {
              success: false,
              error: 'Invalid or expired session token.',
              code: 'invalid_session'
            });
          }
          if (!['intern', 'team_lead', 'admin'].includes(String(session.role))) {
            return sendJson(res, 403, {
              success: false,
              error: 'This session is not authorized to use the Interns OS assistant.',
              code: 'forbidden'
            });
          }
        }

        const messages = normalizeChatMessages(body.messages);
        const evidence = normalizeEvidence(body.evidence);

        if (assistant === 'interns_os' && evidence.length === 0) {
          return sendJson(res, 422, {
            success: false,
            error: 'The Interns OS assistant only answers from retrieved intern handbook evidence.',
            code: 'evidence_required'
          });
        }

        const outcome = await aiRouter.chat({
          messages,
          system: buildSystemPrompt(assistant, evidence),
          maxTokens: 700,
          temperature: 0.35
        });

        if (!outcome.ok || !outcome.result) {
          const statusCode = outcome.errorCode === 'no_provider' || outcome.errorCode === 'providers_cooling' ? 503 : 502;
          return sendJson(res, statusCode, {
            success: false,
            error: outcome.errorMessage || 'No AI provider is currently available. No answer was generated.',
            code: outcome.errorCode || 'ai_unavailable',
            attempts: outcome.attempts
          });
        }

        return sendJson(res, 200, {
          success: true,
          assistant,
          answer: outcome.result.text,
          provider: {
            id: outcome.result.providerId,
            name: outcome.result.providerName,
            mode: outcome.result.mode
          },
          model: outcome.result.model,
          grounded: evidence.length > 0,
          evidenceUsed: evidence.length,
          fallbackUsed: outcome.attempts.length > 1,
          latencyMs: outcome.result.latencyMs,
          usage: outcome.result.usage,
          attempts: outcome.attempts
        });
      }

      // 4. Auth: Register
      if (pathname === '/api/auth/register' && method === 'POST') {
        const authLimit = authLimiter.check(`auth:${ip}`, 20, 60_000);
        if (!authLimit.allowed) {
          return sendJson(res, 429, {
            success: false,
            error: 'Too many authentication attempts. Please retry shortly.',
            code: 'rate_limited'
          }, { 'Retry-After': String(authLimit.retryAfterSeconds) });
        }

        const body = await readJsonBody(req) as Record<string, unknown>;
        const name = cleanString(body.name, 100, 2);
        const password = typeof body.password === 'string' ? body.password : null;
        const requestedRole = body.role ?? 'candidate';

        if (!name || !isValidEmail(body.email) || !password) {
          return sendJson(res, 400, {
            success: false,
            error: 'A valid name, email address, and password are required.'
          });
        }
        if (password.length < 6 || password.length > 200) {
          return sendJson(res, 400, {
            success: false,
            error: 'Password must be between 6 and 200 characters long.'
          });
        }
        if (requestedRole !== 'candidate' && requestedRole !== 'intern') {
          return sendJson(res, 400, {
            success: false,
            error: 'This account type cannot be created through public registration.'
          });
        }

        const cleanEmail = normalizeEmail(body.email);

        for (const existing of state.users.values()) {
          if (existing.email === cleanEmail) {
            return sendJson(res, 409, {
              success: false,
              error: 'An account with this email address already exists.'
            });
          }
        }
        const existingRows = await postgresService.query('SELECT id FROM users WHERE email = $1 LIMIT 1', [cleanEmail]);
        if (existingRows?.length) {
          return sendJson(res, 409, {
            success: false,
            error: 'An account with this email address already exists.'
          });
        }

        const userId = generateId('usr');
        const newUser = {
          id: userId,
          name,
          email: cleanEmail,
          passwordHash: hashPassword(password),
          role: requestedRole as 'candidate' | 'intern',
          coins: 0,
          xp: 0,
          profileProgress: 15,
          internId: requestedRole === 'intern' ? `INT-${userId.slice(4, 16).toUpperCase()}` : undefined,
          createdAt: new Date().toISOString()
        };

        state.users.set(newUser.id, newUser);

        await postgresService.query(
          'INSERT INTO users (id, name, email, password_hash, role, coins, xp, profile_progress, intern_id) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)',
          [newUser.id, newUser.name, newUser.email, newUser.passwordHash, newUser.role, newUser.coins, newUser.xp, newUser.profileProgress, newUser.internId]
        );

        const publicUser = { ...newUser, passwordHash: undefined };
        return sendJson(res, 201, { success: true, user: publicUser });
      }

      // 5. Auth: Login
      if (pathname === '/api/auth/login' && method === 'POST') {
        const authLimit = authLimiter.check(`auth:${ip}`, 20, 60_000);
        if (!authLimit.allowed) {
          return sendJson(res, 429, {
            success: false,
            error: 'Too many authentication attempts. Please retry shortly.',
            code: 'rate_limited'
          }, { 'Retry-After': String(authLimit.retryAfterSeconds) });
        }

        const body = await readJsonBody(req) as Record<string, unknown>;
        const password = typeof body.password === 'string' ? body.password : '';
        if (!isValidEmail(body.email) || !password) {
          return sendJson(res, 400, { success: false, error: 'A valid email and password are required.' });
        }

        const cleanEmail = normalizeEmail(body.email);
        let foundUser: any = null;

        const pgRows = await postgresService.query('SELECT * FROM users WHERE email = $1', [cleanEmail]);
        if (pgRows && pgRows.length > 0) {
          foundUser = pgRows[0];
        } else {
          for (const user of state.users.values()) {
            if (user.email === cleanEmail) {
              foundUser = user;
              break;
            }
          }
        }

        // Use one generic response for both unknown accounts and wrong
        // passwords to avoid account enumeration.
        const storedHash = foundUser?.password_hash ?? foundUser?.passwordHash ?? null;
        const verification = foundUser
          ? verifyPassword(password, storedHash)
          : { valid: false, needsRehash: false };

        if (!foundUser || !verification.valid) {
          return sendJson(res, 401, { success: false, error: 'Invalid email or password.' });
        }

        if (verification.needsRehash) {
          const upgradedHash = hashPassword(password);
          if (foundUser.passwordHash !== undefined || state.users.has(foundUser.id)) {
            const memoryUser = state.users.get(foundUser.id) ?? foundUser;
            state.users.set(foundUser.id, { ...memoryUser, passwordHash: upgradedHash });
          }
          await postgresService.query('UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2', [upgradedHash, foundUser.id]);
          foundUser.password_hash = upgradedHash;
        }

        const rawToken = generateSessionToken();
        const tokenHash = hashSessionToken(rawToken);
        const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();

        const session = {
          token: tokenHash,
          userId: foundUser.id,
          role: foundUser.role,
          name: foundUser.name,
          email: foundUser.email,
          avatar: foundUser.avatar,
          internId: foundUser.intern_id || foundUser.internId,
          coins: Number(foundUser.coins ?? 0),
          xp: Number(foundUser.xp ?? 0),
          profileProgress: Number(foundUser.profile_progress ?? foundUser.profileProgress ?? 0),
          createdAt: new Date().toISOString(),
          expiresAt
        };

        state.sessions.set(tokenHash, session);

        await postgresService.query(
          'INSERT INTO sessions (token, user_id, role, name, email, avatar, intern_id, expires_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)',
          [tokenHash, session.userId, session.role, session.name, session.email, session.avatar, session.internId, session.expiresAt]
        );

        return sendJson(res, 200, { success: true, session: sessionForClient(session, rawToken) }, {
          'Set-Cookie': buildSessionCookie(rawToken, SESSION_TTL_MS / 1000)
        });
      }

      // 6. Auth: Get Current Session / Profile
      if (pathname === '/api/auth/me' && method === 'GET') {
        const token = authToken(req);
        if (!token) {
          return sendJson(res, 401, { success: false, error: 'Unauthorized: No token provided.' });
        }
        const session = await resolveSession(token);
        if (!session) {
          return sendJson(res, 401, { success: false, error: 'Invalid or expired session token.' });
        }
        return sendJson(res, 200, { success: true, user: sessionForClient(session, token) });
      }

      // 7. Auth: Logout
      if (pathname === '/api/auth/logout' && method === 'POST') {
        const token = authToken(req);
        if (token) {
          const tokenHash = hashSessionToken(token);
          state.sessions.delete(tokenHash);
          await postgresService.query('DELETE FROM sessions WHERE token = $1 OR token = $2', [tokenHash, token]);
        }
        return sendJson(res, 200, { success: true, message: 'Successfully logged out.' }, {
          'Set-Cookie': clearSessionCookie()
        });
      }

      // 8. Tasks: authenticated collection
      if (pathname === '/api/tasks' && method === 'GET') {
        const token = authToken(req);
        if (!token) return sendJson(res, 401, { success: false, error: 'Unauthorized: No token provided.' });
        const session = await resolveSession(token);
        if (!session) return sendJson(res, 401, { success: false, error: 'Invalid or expired session token.' });

        const sessionInternId = session.internId ?? session.intern_id;
        const storedTasks = session.role === 'admin'
          ? await postgresService.query('SELECT * FROM tasks')
          : sessionInternId
            ? await postgresService.query('SELECT * FROM tasks WHERE intern_id = $1', [sessionInternId])
            : [];
        const memoryTasks = session.role === 'admin'
          ? Array.from(state.tasks.values())
          : sessionInternId
            ? Array.from(state.tasks.values()).filter(task => task.internId === sessionInternId)
            : [];

        const byId = new Map<string, any>();
        for (const task of [...(storedTasks ?? []), ...memoryTasks]) {
          if (task?.id) byId.set(String(task.id), task);
        }
        return sendJson(res, 200, { success: true, tasks: Array.from(byId.values()) });
      }

      // 9. Tasks: submit proof
      const proofRoute = pathname.match(/^\/api\/tasks\/([^/]+)\/proof$/);
      if (proofRoute && method === 'POST') {
        const token = authToken(req);
        if (!token) return sendJson(res, 401, { success: false, error: 'Unauthorized: No token provided.' });
        const session = await resolveSession(token);
        if (!session) return sendJson(res, 401, { success: false, error: 'Invalid or expired session token.' });

        const taskId = decodeURIComponent(proofRoute[1]);
        if (!taskId || taskId.length > 64) {
          return sendJson(res, 400, { success: false, error: 'Invalid task identifier.' });
        }

        const body = await readJsonBody(req) as Record<string, unknown>;
        const proofUrl = typeof body.proofUrl === 'string' ? body.proofUrl.trim() : '';
        const proofNotes = typeof body.notes === 'string' ? body.notes.trim() : '';

        if (!proofUrl) return sendJson(res, 400, { success: false, error: 'Proof URL is required.' });
        if (!isHttpUrl(proofUrl)) {
          return sendJson(res, 400, { success: false, error: 'Proof URL must be a valid http(s) URL.' });
        }
        if (proofNotes.length > 4000) {
          return sendJson(res, 400, { success: false, error: 'Proof notes must be 4000 characters or fewer.' });
        }

        const taskRows = await postgresService.query('SELECT * FROM tasks WHERE id = $1', [taskId]);
        let task: any = state.tasks.get(taskId) ?? taskRows?.[0];
        if (!task) return sendJson(res, 404, { success: false, error: 'Task not found.' });

        const ownerInternId = task.internId ?? task.intern_id;
        const sessionInternId = session.internId ?? session.intern_id;
        if (session.role !== 'admin' && (!sessionInternId || ownerInternId !== sessionInternId)) {
          // Do not reveal whether the task exists to an unauthorized intern.
          return sendJson(res, 404, { success: false, error: 'Task not found.' });
        }

        const submittedAt = new Date().toISOString();
        if (state.tasks.has(taskId)) {
          task = { ...task, status: 'submitted', proofUrl, proofNotes, submittedAt };
          state.tasks.set(taskId, task);
        } else {
          const updated = await postgresService.query(
            'UPDATE tasks SET status = $1, proof_url = $2, proof_notes = $3, submitted_at = $4, updated_at = NOW() WHERE id = $5 RETURNING *',
            ['submitted', proofUrl, proofNotes, submittedAt, taskId]
          );
          task = updated?.[0] ?? { ...task, status: 'submitted', proof_url: proofUrl, proof_notes: proofNotes, submitted_at: submittedAt };
        }
        return sendJson(res, 200, { success: true, task });
      }

      // 10. Auth: forgot password (generic response, no account enumeration)
      if (pathname === '/api/auth/forgot-password' && method === 'POST') {
        const authLimit = authLimiter.check(`auth:${ip}`, 20, 60_000);
        if (!authLimit.allowed) {
          return sendJson(res, 429, { success: false, error: 'Too many authentication attempts. Please retry shortly.', code: 'rate_limited' }, { 'Retry-After': String(authLimit.retryAfterSeconds) });
        }

        const body = await readJsonBody(req) as Record<string, unknown>;
        if (!isValidEmail(body.email)) {
          return sendJson(res, 400, { success: false, error: 'A valid email address is required.' });
        }
        const cleanEmail = normalizeEmail(body.email);

        let userId: string | null = null;
        const pgRows = await postgresService.query('SELECT id FROM users WHERE email = $1 LIMIT 1', [cleanEmail]);
        if (pgRows?.length) userId = String(pgRows[0].id);
        if (!userId) {
          for (const user of state.users.values()) {
            if (user.email === cleanEmail) { userId = String(user.id); break; }
          }
        }

        let devResetToken: string | undefined;
        if (userId) {
          const token = generateId('rst').replace(/^rst_/, 'rst_');
          const rawToken = `rst_${token}`;
          const tokenHash = hashSessionToken(rawToken);
          const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();

          // Remove any previous reset tokens for this user.
          for (const [key, record] of state.passwordResetTokens.entries()) {
            if (record.userId === userId) state.passwordResetTokens.delete(key);
          }
          await postgresService.query('DELETE FROM password_reset_tokens WHERE user_id = $1', [userId]);

          state.passwordResetTokens.set(tokenHash, { token: tokenHash, userId, expiresAt, used: false });
          await postgresService.query(
            'INSERT INTO password_reset_tokens (token, user_id, expires_at) VALUES ($1, $2, $3)',
            [tokenHash, userId, expiresAt]
          );

          if (process.env.NODE_ENV !== 'production') devResetToken = rawToken;
        }

        const response: Record<string, unknown> = {
          success: true,
          message: 'If an account with that email exists, a password reset link has been sent.'
        };
        if (devResetToken) response.devResetToken = devResetToken;
        return sendJson(res, 200, response);
      }

      // 11. Auth: reset password
      if (pathname === '/api/auth/reset-password' && method === 'POST') {
        const authLimit = authLimiter.check(`auth:${ip}`, 20, 60_000);
        if (!authLimit.allowed) {
          return sendJson(res, 429, { success: false, error: 'Too many authentication attempts. Please retry shortly.', code: 'rate_limited' }, { 'Retry-After': String(authLimit.retryAfterSeconds) });
        }

        const body = await readJsonBody(req) as Record<string, unknown>;
        const token = typeof body.token === 'string' ? body.token.trim() : '';
        const password = typeof body.password === 'string' ? body.password : '';
        if (!token) return sendJson(res, 400, { success: false, error: 'A reset token is required.' });
        if (password.length < 6 || password.length > 200) {
          return sendJson(res, 400, { success: false, error: 'Password must be between 6 and 200 characters long.' });
        }

        const tokenHash = hashSessionToken(token);
        let record: any = state.passwordResetTokens.get(tokenHash);
        if (!record) {
          const rows = await postgresService.query('SELECT * FROM password_reset_tokens WHERE token = $1', [tokenHash]);
          if (rows?.length) record = rows[0];
        }
        // Backward compatibility for raw-token storage.
        if (!record) {
          const rows = await postgresService.query('SELECT * FROM password_reset_tokens WHERE token = $1', [token]);
          if (rows?.length) record = rows[0];
        }

        const expiresAt = record?.expiresAt ?? record?.expires_at;
        if (!record || record.used || record.used_at || !Number.isFinite(Date.parse(expiresAt)) || Date.parse(expiresAt) <= Date.now()) {
          return sendJson(res, 400, { success: false, error: 'This password reset link is invalid or has expired.' });
        }

        const userId = String(record.userId ?? record.user_id);
        const newHash = hashPassword(password);

        const memoryUser = state.users.get(userId);
        if (memoryUser) state.users.set(userId, { ...memoryUser, passwordHash: newHash });
        await postgresService.query('UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2', [newHash, userId]);

        state.passwordResetTokens.delete(tokenHash);
        if (record.token) state.passwordResetTokens.delete(String(record.token));
        await postgresService.query('DELETE FROM password_reset_tokens WHERE token = $1 OR token = $2', [tokenHash, token]);

        // Revoke all sessions for the user.
        for (const [key, session] of state.sessions.entries()) {
          if (session.userId === userId) state.sessions.delete(key);
        }
        await postgresService.query('DELETE FROM sessions WHERE user_id = $1', [userId]);

        return sendJson(res, 200, { success: true, message: 'Password has been reset successfully.' });
      }

      // 12. Auth: verify email
      if (pathname === '/api/auth/verify-email' && method === 'POST') {
        const body = await readJsonBody(req) as Record<string, unknown>;
        const token = typeof body.token === 'string' ? body.token.trim() : '';
        if (!token) return sendJson(res, 400, { success: false, error: 'A verification token is required.' });

        const tokenHash = hashSessionToken(token);
        let record: any = state.emailVerificationTokens.get(tokenHash);
        if (!record) {
          const rows = await postgresService.query('SELECT * FROM email_verification_tokens WHERE token = $1', [tokenHash]);
          if (rows?.length) record = rows[0];
        }
        if (!record) {
          const rows = await postgresService.query('SELECT * FROM email_verification_tokens WHERE token = $1', [token]);
          if (rows?.length) record = rows[0];
        }

        const expiresAt = record?.expiresAt ?? record?.expires_at;
        if (!record || record.used || record.used_at || !Number.isFinite(Date.parse(expiresAt)) || Date.parse(expiresAt) <= Date.now()) {
          return sendJson(res, 400, { success: false, error: 'This verification link is invalid or has expired.' });
        }

        const userId = String(record.userId ?? record.user_id);
        state.emailVerificationTokens.delete(tokenHash);
        if (record.token) state.emailVerificationTokens.delete(String(record.token));
        await postgresService.query('DELETE FROM email_verification_tokens WHERE token = $1 OR token = $2', [tokenHash, token]);
        await postgresService.query('UPDATE users SET email_verified = TRUE, email_verified_at = NOW(), updated_at = NOW() WHERE id = $1', [userId]);

        const memoryUser = state.users.get(userId);
        if (memoryUser) state.users.set(userId, { ...memoryUser, emailVerified: true });

        return sendJson(res, 200, { success: true, message: 'Email verified successfully.' });
      }

      // 13. Auth: update current profile
      if (pathname === '/api/auth/profile' && method === 'PATCH') {
        const token = authToken(req);
        if (!token) return sendJson(res, 401, { success: false, error: 'Unauthorized: No token provided.' });
        const session = await resolveSession(token);
        if (!session) return sendJson(res, 401, { success: false, error: 'Invalid or expired session token.' });

        const body = await readJsonBody(req) as Record<string, unknown>;
        const name = cleanString(body.name, 100, 2);
        const email = typeof body.email === 'string' ? normalizeEmail(body.email) : null;
        if (!name || !email || !isValidEmail(email)) {
          return sendJson(res, 400, { success: false, error: 'A valid name and email address are required.' });
        }

        const existingRows = await postgresService.query('SELECT id FROM users WHERE email = $1 AND id <> $2 LIMIT 1', [email, session.userId]);
        if (existingRows?.length) {
          return sendJson(res, 409, { success: false, error: 'An account with this email address already exists.' });
        }
        for (const user of state.users.values()) {
          if (user.email === email && user.id !== session.userId) {
            return sendJson(res, 409, { success: false, error: 'An account with this email address already exists.' });
          }
        }

        const memoryUser = state.users.get(session.userId);
        if (memoryUser) state.users.set(session.userId, { ...memoryUser, name, email });
        await postgresService.query(
          'UPDATE users SET name = $1, email = $2, updated_at = NOW() WHERE id = $3',
          [name, email, session.userId]
        );

        session.name = name;
        session.email = email;
        state.sessions.set(session.token, session);
        await postgresService.query(
          'UPDATE sessions SET name = $1, email = $2 WHERE token = $3',
          [name, email, session.token]
        );

        return sendJson(res, 200, { success: true, message: 'Profile updated successfully.' });
      }

      // 14. Certificates: public verification
      const certificateRoute = pathname.match(/^\/api\/certificates\/verify\/([^/]+)$/);
      if (certificateRoute && method === 'GET') {
        const token = decodeURIComponent(certificateRoute[1]).trim();
        if (!token || token.length > 128) {
          return sendJson(res, 400, { success: false, error: 'A valid certificate token is required.' });
        }

        let record: any = state.certificates.get(token);
        if (!record) {
          const rows = await postgresService.query('SELECT * FROM certificates WHERE token = $1', [token]);
          if (rows?.length) record = rows[0];
        }

        if (!record) {
          return sendJson(res, 404, { success: false, error: 'Certificate not found.' });
        }

        return sendJson(res, 200, {
          success: true,
          certificate: {
            token: String(record.token),
            certificateNumber: String(record.certificateNumber ?? record.certificate_number ?? record.token),
            studentName: String(record.studentName ?? record.student_name ?? 'Verified Recipient'),
            domain: String(record.domain ?? 'Technology Cohort'),
            role: String(record.role ?? 'Intern'),
            issueDate: String(record.issueDate ?? record.issue_date ?? ''),
            grade: String(record.grade ?? 'Verified'),
            cohort: String(record.cohort ?? ''),
            issuer: String(record.issuer ?? 'UpToSkills Certification Board')
          }
        });
      }

      // 15. Job applications
      const jobApplyRoute = pathname.match(/^\/api\/jobs\/([^/]+)\/apply$/);
      if (jobApplyRoute && method === 'POST') {
        const jobId = decodeURIComponent(jobApplyRoute[1]).trim();
        if (!jobId || jobId.length > 128) {
          return sendJson(res, 400, { success: false, error: 'A valid job identifier is required.' });
        }

        const body = await readJsonBody(req) as Record<string, unknown>;
        const name = cleanString(body.name, 120, 2);
        const email = typeof body.email === 'string' ? normalizeEmail(body.email) : null;
        const note = typeof body.note === 'string' ? body.note.trim().slice(0, 4000) : '';
        if (!name || !email || !isValidEmail(email)) {
          return sendJson(res, 400, { success: false, error: 'A valid name and email address are required.' });
        }

        const token = authToken(req);
        let session: any = null;
        if (token) {
          session = await resolveSession(token);
          if (!session) return sendJson(res, 401, { success: false, error: 'Invalid or expired session token.' });
        }

        const application = {
          id: generateId('app'),
          jobId,
          userId: session?.userId,
          name,
          email,
          note,
          status: 'submitted',
          createdAt: new Date().toISOString()
        };

        state.applications.set(application.id, application);
        await postgresService.query(
          'INSERT INTO job_applications (id, job_id, user_id, name, email, note, status) VALUES ($1, $2, $3, $4, $5, $6, $7)',
          [application.id, application.jobId, application.userId, application.name, application.email, application.note, application.status]
        );

        return sendJson(res, 201, { success: true, application });
      }

      // 16. General inquiries (support, partners, billing, suggestions)
      const inquiryKinds: Record<string, string> = {
        '/api/support/inquiries': 'support',
        '/api/partners/college-mou': 'partner_college_mou',
        '/api/partners/job-requirement': 'partner_job_requirement',
        '/api/partners/demo': 'partner_demo',
        '/api/billing/pro-request': 'billing_pro_request',
        '/api/interns/suggestions': 'intern_suggestion'
      };

      if (inquiryKinds[pathname] && method === 'POST') {
        const kind = inquiryKinds[pathname];
        const body = await readJsonBody(req) as Record<string, unknown>;

        const token = authToken(req);
        let session: any = null;
        if (kind === 'intern_suggestion') {
          if (!token) return sendJson(res, 401, { success: false, error: 'Unauthorized: No token provided.' });
          session = await resolveSession(token);
          if (!session) return sendJson(res, 401, { success: false, error: 'Invalid or expired session token.' });
        } else if (token) {
          session = await resolveSession(token);
          if (!session) return sendJson(res, 401, { success: false, error: 'Invalid or expired session token.' });
        }

        const name = typeof body.name === 'string' ? cleanString(body.name, 120, 1) : null;
        const email = typeof body.email === 'string' ? normalizeEmail(body.email) : null;
        const organization = typeof body.organization === 'string' ? cleanString(body.organization, 200, 1) : null;
        const message = typeof body.message === 'string' ? body.message.trim().slice(0, 4000) : '';
        const notes = typeof body.notes === 'string' ? body.notes.trim().slice(0, 4000) : '';
        const category = typeof body.category === 'string' ? cleanString(body.category, 120, 1) : null;
        const suggestion = typeof body.suggestion === 'string' ? body.suggestion.trim().slice(0, 4000) : '';

        if (email && !isValidEmail(email)) {
          return sendJson(res, 400, { success: false, error: 'A valid email address is required.' });
        }

        if (kind === 'support' && (!name || !email || !message)) {
          return sendJson(res, 400, { success: false, error: 'Name, email, and message are required.' });
        }
        if (kind.startsWith('partner_') && (!organization || !email || !(notes || message))) {
          return sendJson(res, 400, { success: false, error: 'Organization, email, and requirements are required.' });
        }
        if (kind === 'intern_suggestion' && !suggestion) {
          return sendJson(res, 400, { success: false, error: 'A suggestion is required.' });
        }

        const inquiry = {
          id: generateId('inq'),
          kind,
          userId: session?.userId,
          name: name || session?.name,
          email: email || session?.email,
          organization,
          message: message || notes || suggestion,
          payload: body,
          status: 'received',
          createdAt: new Date().toISOString()
        };

        state.inquiries.set(inquiry.id, inquiry);
        await postgresService.query(
          'INSERT INTO inquiries (id, kind, user_id, name, email, organization, message, payload, status) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)',
          [inquiry.id, inquiry.kind, inquiry.userId, inquiry.name, inquiry.email, inquiry.organization, inquiry.message, JSON.stringify(inquiry.payload), inquiry.status]
        );

        return sendJson(res, 201, { success: true, inquiry: { id: inquiry.id, kind: inquiry.kind, status: inquiry.status } });
      }

      // 17. Intern requests
      if (pathname === '/api/requests' && method === 'GET') {
        const token = authToken(req);
        if (!token) return sendJson(res, 401, { success: false, error: 'Unauthorized: No token provided.' });
        const session = await resolveSession(token);
        if (!session) return sendJson(res, 401, { success: false, error: 'Invalid or expired session token.' });

        const internId = session.internId ?? session.intern_id;
        const rows = session.role === 'admin' || session.role === 'team_lead'
          ? await postgresService.query('SELECT * FROM requests ORDER BY submitted_at DESC')
          : internId
            ? await postgresService.query('SELECT * FROM requests WHERE intern_id = $1 ORDER BY submitted_at DESC', [internId])
            : [];

        const memory = Array.from(state.requests.values()).filter((request: any) => {
          if (session.role === 'admin' || session.role === 'team_lead') return true;
          return internId && request.internId === internId;
        });

        const byId = new Map<string, any>();
        for (const request of [...(rows ?? []), ...memory]) {
          if (request?.id) byId.set(String(request.id), request);
        }

        const requests = Array.from(byId.values()).map((request: any) => ({
          id: String(request.id),
          internId: String(request.internId ?? request.intern_id ?? ''),
          internName: String(request.internName ?? request.intern_name ?? ''),
          type: String(request.type ?? ''),
          reason: String(request.reason ?? ''),
          status: String(request.status ?? 'pending'),
          startDate: request.startDate ?? request.start_date,
          endDate: request.endDate ?? request.end_date,
          submittedAt: String(request.submittedAt ?? request.submitted_at ?? '')
        }));

        return sendJson(res, 200, { success: true, requests });
      }

      if (pathname === '/api/requests' && method === 'POST') {
        const token = authToken(req);
        if (!token) return sendJson(res, 401, { success: false, error: 'Unauthorized: No token provided.' });
        const session = await resolveSession(token);
        if (!session) return sendJson(res, 401, { success: false, error: 'Invalid or expired session token.' });

        const internId = session.internId ?? session.intern_id;
        if (!internId) return sendJson(res, 403, { success: false, error: 'This session is not an intern account.' });

        const body = await readJsonBody(req) as Record<string, unknown>;
        const type = typeof body.type === 'string' ? body.type.trim() : '';
        const allowedTypes = new Set(['leave', 'dispensation', 'escalation', 'technical']);
        if (!allowedTypes.has(type)) {
          return sendJson(res, 400, { success: false, error: 'A valid request type is required.' });
        }

        const subject = typeof body.subject === 'string' ? body.subject.trim().slice(0, 200) : '';
        const details = typeof body.details === 'string' ? body.details.trim().slice(0, 4000) : (typeof body.reason === 'string' ? body.reason.trim().slice(0, 4000) : '');
        const reason = details ? (subject ? `${subject}\n\n${details}` : details) : (subject || 'No details provided.');
        const startDate = typeof body.startDate === 'string' ? body.startDate.trim() : (typeof body.start_date === 'string' ? body.start_date.trim() : undefined);
        const endDate = typeof body.endDate === 'string' ? body.endDate.trim() : (typeof body.end_date === 'string' ? body.end_date.trim() : undefined);

        const request = {
          id: generateId('req'),
          internId,
          internName: session.name,
          type,
          reason,
          status: 'pending',
          startDate,
          endDate,
          submittedAt: new Date().toISOString()
        };

        state.requests.set(request.id, request);
        await postgresService.query(
          'INSERT INTO requests (id, intern_id, intern_name, type, reason, status, start_date, end_date) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)',
          [request.id, request.internId, request.internName, request.type, request.reason, request.status, request.startDate || null, request.endDate || null]
        );

        return sendJson(res, 201, { success: true, request });
      }

      // 18. Competitions: read-only catalog
      if (pathname === '/api/competitions' && method === 'GET') {
        const rows = await postgresService.query('SELECT * FROM competitions');
        const memory = Array.from(state.competitions.values());
        const byId = new Map<string, any>();
        for (const row of [...(rows ?? []), ...memory]) {
          if (row?.id) byId.set(String(row.id), row);
        }
        return sendJson(res, 200, { success: true, competitions: Array.from(byId.values()) });
      }

      // 19. Fallback 404
      return sendJson(res, 404, {
        success: false,
        error: `Route ${method} ${pathname} not found.`
      });
    } catch (error) {
      if (error instanceof HttpError) {
        return sendJson(res, error.statusCode, {
          success: false,
          error: error.message,
          code: error.code
        });
      }
      console.error('[UpToSkills API] Unhandled request error:', error);
      return sendJson(res, 500, {
        success: false,
        error: 'Internal server error.'
      });
    }
  });

  return server;
}

// Server startup is intentionally kept out of this module so it can be imported
// by serverless bundles without opening a listening socket. Use server/run.ts
// (or `npm run server`) to start the standalone HTTP server.
