/**
 * PostgreSQL Connection & Lifecycle Manager for UpToSkills Backend.
 * 
 * Supports:
 * - Direct PostgreSQL connection string (DATABASE_URL / POSTGRES_URL)
 * - Individual PG environment variables (PGHOST, PGPORT, PGDATABASE, PGUSER, PGPASSWORD)
 * - Automatic startup migration execution against schema.sql
 * - Transparent offline fallback telemetry (never silently pretends PostgreSQL is active when it is offline)
 */

import pg from 'pg';
import fs from 'fs';
import path from 'path';

const { Pool } = pg;
const MODULE_DIRECTORY = path.resolve(process.cwd(), 'server', 'db');

export interface PostgresConnectionStatus {
  connected: boolean;
  driver: 'postgres' | 'offline_fallback';
  databaseUrlConfigured: boolean;
  host?: string;
  database?: string;
  latencyMs?: number;
  error?: string;
}

export class PostgresService {
  private pool: pg.Pool | null = null;
  private isConnected = false;
  private lastError: string | null = null;

  constructor() {
    this.initPool();
  }

  private initPool() {
    const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL;

    if (connectionString) {
      try {
        this.pool = new Pool({
          connectionString,
          ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : undefined,
          connectionTimeoutMillis: 5000,
          idleTimeoutMillis: 30000
        });
      } catch (err: any) {
        this.lastError = err?.message || 'Failed to initialize PostgreSQL pool.';
        this.pool = null;
      }
    } else if (process.env.PGHOST && process.env.PGDATABASE) {
      try {
        this.pool = new Pool({
          host: process.env.PGHOST,
          port: parseInt(process.env.PGPORT || '5432', 10),
          database: process.env.PGDATABASE,
          user: process.env.PGUSER || 'postgres',
          password: process.env.PGPASSWORD || '',
          connectionTimeoutMillis: 5000
        });
      } catch (err: any) {
        this.lastError = err?.message || 'Failed to initialize PG client.';
        this.pool = null;
      }
    } else {
      this.lastError = 'DATABASE_URL or PGHOST is not set in environment.';
      this.pool = null;
    }
  }

  /**
   * Health check to test active PostgreSQL connection and measure ping latency
   */
  public async checkConnection(): Promise<PostgresConnectionStatus> {
    const hasConfig = Boolean(process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.PGHOST);

    if (!this.pool) {
      return {
        connected: false,
        driver: 'offline_fallback',
        databaseUrlConfigured: hasConfig,
        error: this.lastError || 'No PostgreSQL connection string provided.'
      };
    }

    const start = Date.now();
    try {
      const client = await this.pool.connect();
      try {
        const res = await client.query('SELECT current_database() as db, version() as ver;');
        const latencyMs = Date.now() - start;
        this.isConnected = true;
        this.lastError = null;

        return {
          connected: true,
          driver: 'postgres',
          databaseUrlConfigured: true,
          database: res.rows[0]?.db,
          latencyMs
        };
      } finally {
        client.release();
      }
    } catch (err: any) {
      this.isConnected = false;
      this.lastError = err?.message || 'Connection test failed.';
      return {
        connected: false,
        driver: 'offline_fallback',
        databaseUrlConfigured: true,
        error: this.lastError!
      };
    }
  }

  /**
   * Runs the schema.sql migration against connected PostgreSQL instance
   */
  public async runMigrations(): Promise<{ success: boolean; message: string }> {
    const status = await this.checkConnection();
    if (!status.connected || !this.pool) {
      return {
        success: false,
        message: `Skipping migration: PostgreSQL is offline (${status.error || 'not configured'}).`
      };
    }

    try {
      const schemaPath = path.resolve(MODULE_DIRECTORY, 'schema.sql');
      if (!fs.existsSync(schemaPath)) {
        return { success: false, message: `schema.sql file not found at ${schemaPath}` };
      }

      const ddl = fs.readFileSync(schemaPath, 'utf-8');
      const client = await this.pool.connect();
      try {
        await client.query('BEGIN');
        await client.query(ddl);
        await client.query('COMMIT');
        return { success: true, message: 'PostgreSQL schema migrations executed successfully.' };
      } catch (migrationErr: any) {
        await client.query('ROLLBACK');
        return { success: false, message: `Migration transaction failed: ${migrationErr?.message}` };
      } finally {
        client.release();
      }
    } catch (err: any) {
      return { success: false, message: `Failed to read or execute migrations: ${err?.message}` };
    }
  }

  /**
   * Executes a parameterized query against PostgreSQL if online.
   */
  public async query<T = any>(sql: string, params: any[] = []): Promise<T[] | null> {
    if (!this.pool || !this.isConnected) {
      return null;
    }

    try {
      const result = await this.pool.query(sql, params);
      return result.rows as T[];
    } catch (err) {
      console.warn('PostgreSQL query error, falling back:', err);
      return null;
    }
  }

  public getPool(): pg.Pool | null {
    return this.pool;
  }
}

export const postgresService = new PostgresService();
