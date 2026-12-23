/**
 * Client-side AI gateway adapter.
 *
 * This file intentionally contains no provider API keys. All model calls go
 * through the application's server-side /api/ai gateway. When the gateway is
 * not deployed or no provider is configured, calls return null and the local
 * grounded retrieval engine answers instead.
 */

import { ConversationMessage } from '../types';
import { db } from './databaseService';
import { getApiBaseUrl } from './runtimeConfig';

export type AIAssistantScope = 'public' | 'interns_os';

export interface AIEvidence {
  title: string;
  sourceUrl?: string;
  excerpt: string;
  section?: string;
  docId?: string;
  chunkId?: string;
}

export interface AIProviderStatus {
  hasApiKey: boolean;
  mode: 'live-llm' | 'local-verified';
  providerName: string;
  model: string;
  configuredProviders: number;
  available: boolean;
  lastCheckedAt?: string;
  lastError?: string;
}

export interface AIGatewayResult {
  text: string;
  assistant: AIAssistantScope;
  provider: {
    id: string;
    name: string;
    mode: 'cloud' | 'local';
  };
  model: string;
  grounded: boolean;
  fallbackUsed: boolean;
  latencyMs: number;
  usage?: {
    promptTokens?: number;
    completionTokens?: number;
    totalTokens?: number;
  };
}

export interface AIChatOptions {
  assistant: AIAssistantScope;
  messages: ConversationMessage[];
  evidence?: AIEvidence[];
  signal?: AbortSignal;
}

const LOCAL_STATUS: AIProviderStatus = {
  hasApiKey: false,
  mode: 'local-verified',
  providerName: 'Local Grounded Engine',
  model: 'Local-RAG-v3',
  configuredProviders: 0,
  available: false
};

const STATUS_CACHE_MS = 30_000;
const STATUS_TIMEOUT_MS = 5_000;
const CHAT_TIMEOUT_MS = 40_000;
const AI_STATUS_ENDPOINT = '/api/ai/status';
const AI_CHAT_ENDPOINT = '/api/ai/chat';

function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof fetch === 'function';
}

async function fetchWithTimeout(
  input: string,
  init: RequestInit,
  timeoutMs: number,
  externalSignal?: AbortSignal
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      clearTimeout(timer);
      controller.abort();
    } else {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }

  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
    externalSignal?.removeEventListener('abort', onExternalAbort);
  }
}

export class AIProvider {
  private status: AIProviderStatus = { ...LOCAL_STATUS };
  private statusFetchedAt = 0;
  private statusRequest: Promise<AIProviderStatus> | null = null;
  private lastChatError: string | null = null;

  public getStatus(): AIProviderStatus {
    return this.status;
  }

  public getLastError(): string | null {
    return this.lastChatError;
  }

  public async refreshStatus(force = false): Promise<AIProviderStatus> {
    if (!isBrowser()) return this.status;
    if (!force && Date.now() - this.statusFetchedAt < STATUS_CACHE_MS) {
      return this.status;
    }
    if (this.statusRequest) return this.statusRequest;

    this.statusRequest = this.fetchStatus();
    try {
      return await this.statusRequest;
    } finally {
      this.statusRequest = null;
    }
  }

  private async fetchStatus(): Promise<AIProviderStatus> {
    const apiBase = getApiBaseUrl();
    try {
      const response = await fetchWithTimeout(`${apiBase}${AI_STATUS_ENDPOINT}`, {
        method: 'GET',
        credentials: 'include',
        headers: { Accept: 'application/json' }
      }, STATUS_TIMEOUT_MS);

      if (!response.ok) {
        this.status = {
          ...LOCAL_STATUS,
          lastCheckedAt: new Date().toISOString(),
          lastError: `AI gateway status returned HTTP ${response.status}`
        };
        return this.status;
      }

      const data = await response.json();
      const providers = Array.isArray(data?.providers) ? data.providers : [];
      const configured = providers.filter((provider: any) => provider?.configured === true);
      const live = data?.mode === 'live-llm' && configured.length > 0;

      this.status = {
        hasApiKey: false,
        mode: live ? 'live-llm' : 'local-verified',
        providerName: live
          ? configured.length === 1
            ? String(configured[0].name || 'Server AI Provider')
            : `Server AI Gateway (${configured.length} providers)`
          : 'Local Grounded Engine',
        model: live
          ? configured.map((provider: any) => String(provider.model || '')).filter(Boolean).join(', ')
          : 'Local-RAG-v3',
        configuredProviders: configured.length,
        available: live,
        lastCheckedAt: new Date().toISOString()
      };
    } catch {
      this.status = { ...LOCAL_STATUS, lastCheckedAt: new Date().toISOString() };
    } finally {
      this.statusFetchedAt = Date.now();
    }

    return this.status;
  }

  public async chat(options: AIChatOptions): Promise<AIGatewayResult | null> {
    if (!isBrowser()) return null;
    this.lastChatError = null;

    const messages = options.messages
      .filter(message => message && (message.role === 'user' || message.role === 'assistant'))
      .filter(message => typeof message.content === 'string' && message.content.trim().length > 0)
      .slice(-10)
      .map(message => ({
        role: message.role,
        content: message.content.slice(0, 4000)
      }));

    if (messages.length === 0 || messages[messages.length - 1].role !== 'user') {
      return null;
    }

    const session = db.getActiveSession();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json'
    };
    if (options.assistant === 'interns_os') {
      if (!session) return null;
      if (session.token && session.authMode !== 'cookie') {
        headers.Authorization = `Bearer ${session.token}`;
      }
    }

    const apiBase = getApiBaseUrl();
    try {
      const response = await fetchWithTimeout(`${apiBase}${AI_CHAT_ENDPOINT}`, {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify({
          assistant: options.assistant,
          messages,
          evidence: (options.evidence || []).slice(0, 6)
        })
      }, CHAT_TIMEOUT_MS, options.signal);

      if (!response.ok) {
        if (response.status === 429) {
          this.lastChatError = 'AI request rate limit reached. Answering with local grounded retrieval.';
        } else if (response.status === 401 || response.status === 403) {
          this.lastChatError = 'Authentication required for live Interns OS AI gateway.';
        } else {
          this.lastChatError = `AI gateway returned HTTP ${response.status}. Using local grounded retrieval.`;
        }
        return null;
      }

      const data = await response.json();
      if (!data?.success || typeof data.answer !== 'string' || !data.answer.trim()) {
        return null;
      }

      const provider = data.provider ?? {};
      const result: AIGatewayResult = {
        text: data.answer.trim(),
        assistant: options.assistant,
        provider: {
          id: String(provider.id || 'unknown'),
          name: String(provider.name || 'Server AI Provider'),
          mode: provider.mode === 'local' ? 'local' : 'cloud'
        },
        model: String(data.model || 'unknown'),
        grounded: data.grounded === true,
        fallbackUsed: data.fallbackUsed === true,
        latencyMs: Number(data.latencyMs) || 0,
        usage: data.usage && typeof data.usage === 'object' ? {
          promptTokens: typeof data.usage.promptTokens === 'number' ? data.usage.promptTokens : undefined,
          completionTokens: typeof data.usage.completionTokens === 'number' ? data.usage.completionTokens : undefined,
          totalTokens: typeof data.usage.totalTokens === 'number' ? data.usage.totalTokens : undefined
        } : undefined
      };

      this.status = {
        ...this.status,
        hasApiKey: false,
        mode: 'live-llm',
        providerName: result.provider.name,
        model: result.model,
        available: true,
        lastCheckedAt: new Date().toISOString()
      };

      return result;
    } catch (error) {
      if (options.signal?.aborted) {
        throw error;
      }
      this.lastChatError = 'AI gateway unavailable. Using local grounded engine.';
      return null;
    }
  }

  public async generateWithLiveLLM(
    prompt: string,
    history: ConversationMessage[] = [],
    _systemContext?: string,
    options: { assistant?: AIAssistantScope; evidence?: AIEvidence[]; signal?: AbortSignal } = {}
  ): Promise<string | null> {
    const result = await this.chat({
      assistant: options.assistant ?? 'public',
      messages: [...history, { role: 'user', content: prompt }],
      evidence: options.evidence,
      signal: options.signal
    });
    return result?.text ?? null;
  }
}

export const aiProvider = new AIProvider();
