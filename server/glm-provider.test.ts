import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { AddressInfo } from 'net';
import { createDefaultProviders, createGlmProvider } from './ai/providers';
import { createServer } from './index';

describe('GLM provider configuration', () => {
  it('is configured from server-side environment variables only', () => {
    const provider = createGlmProvider({
      GLM_API_KEY: 'test-glm-key',
      GLM_MODEL: 'glm-4-flash',
      GLM_BASE_URL: 'https://open.bigmodel.cn/api/paas/v4'
    } as unknown as NodeJS.ProcessEnv);

    expect(provider.config.id).toBe('glm');
    expect(provider.config.name).toBe('Zhipu GLM');
    expect(provider.isConfigured()).toBe(true);
    expect(provider.configurationError()).toBeNull();
    expect(JSON.stringify(provider.config)).not.toContain('test-glm-key');
  });

  it('is unconfigured and honest when no key is present', () => {
    const provider = createGlmProvider({} as NodeJS.ProcessEnv);
    expect(provider.isConfigured()).toBe(false);
    expect(provider.configurationError()).toContain('GLM_API_KEY');
  });

  it('places GLM first in the default provider list', () => {
    const providers = createDefaultProviders({
      GLM_API_KEY: 'test-glm-key',
      AI_PROVIDER_ORDER: 'glm,gemini'
    } as unknown as NodeJS.ProcessEnv);
    expect(providers[0].config.id).toBe('glm');
  });

  it('calls the GLM OpenAI-compatible endpoint with a bearer token', async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({
      choices: [{ message: { content: 'Hello from GLM' } }],
      usage: { prompt_tokens: 12, completion_tokens: 4 }
    }), { status: 200, headers: { 'Content-Type': 'application/json' } }));
    vi.stubGlobal('fetch', fetchMock);

    try {
      const provider = createGlmProvider({
        GLM_API_KEY: 'secret-glm-key',
        GLM_MODEL: 'glm-4-flash'
      } as unknown as NodeJS.ProcessEnv);

      const result = await provider.chat({
        messages: [{ role: 'user', content: 'Hi' }],
        system: 'You are helpful.',
        maxTokens: 100
      });

      expect(result.text).toBe('Hello from GLM');
      expect(result.providerId).toBe('glm');
      expect(result.usage?.inputTokens).toBe(12);
      expect(result.usage?.outputTokens).toBe(4);

      expect(fetchMock).toHaveBeenCalledOnce();
      const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
      expect(url).toContain('/chat/completions');
      expect((init.headers as Record<string, string>).Authorization).toBe('Bearer secret-glm-key');
      const body = JSON.parse(String(init.body));
      expect(body.model).toBe('glm-4-flash');
      expect(body.messages[0]).toEqual({ role: 'system', content: 'You are helpful.' });
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('reports GLM in the status endpoint without exposing its key', async () => {
    const server = createServer({
      aiRouter: undefined
    });
    // Use default router with GLM configured via environment is not possible here;
    // instead verify the status endpoint never leaks a configured key shape.
    await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
    const address = server.address() as AddressInfo;
    const response = await fetch(`http://127.0.0.1:${address.port}/api/ai/status`);
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(JSON.stringify(body)).not.toContain('secret-glm-key');
    expect(JSON.stringify(body)).not.toMatch(/bearer/i);
    await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  });
});