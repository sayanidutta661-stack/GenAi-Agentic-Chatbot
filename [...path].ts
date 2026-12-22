import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createServer, postgresService } from '../dist-server/index.mjs';

let server: any;
let migrationPromise: Promise<void> | null = null;

function getServer() {
  if (!server) {
    server = createServer();
  }
  return server;
}

async function ensureMigrations() {
  if (!migrationPromise) {
    migrationPromise = (async () => {
      try {
        const result = await postgresService.runMigrations();
        console.log('[UpToSkills DB]', result?.message ?? 'Migrations completed');
      } catch (error) {
        console.error('[UpToSkills DB] Migration failed:', error);
      }
    })();
  }
  return migrationPromise;
}

export const config = {
  api: { bodyParser: false }
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  await ensureMigrations();
  const serverInstance = getServer();

  await new Promise<void>((resolve) => {
    const done = () => resolve();
    res.on('finish', done);
    res.on('close', done);
    serverInstance.emit('request', req, res);
  });
}