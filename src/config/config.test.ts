import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { validateConfig, defaultConfig, defaultModels } from './schema.js';
import { getModelById, getEnabledModels } from './index.js';
import type { ConfigFile } from '../types/index.js';

describe('defaultModels', () => {
  it('should have 36 default models (6 direct + 13 OpenRouter + 9 Ollama + 8 OpenCode)', () => {
    expect(defaultModels).toHaveLength(36);
  });

  it('should include models from all 6 providers', () => {
    const providers = defaultModels.map(m => m.provider);
    expect(providers).toContain('openai');
    expect(providers).toContain('anthropic');
    expect(providers).toContain('google');
    expect(providers).toContain('openrouter');
    expect(providers).toContain('ollama');
    expect(providers).toContain('opencode');
  });

  it('should have 6 direct API models enabled by default', () => {
    const directModels = defaultModels.filter(m => 
      m.provider !== 'openrouter' && m.provider !== 'ollama' && m.provider !== 'opencode'
    );
    expect(directModels).toHaveLength(6);
    expect(directModels.every(m => m.enabled)).toBe(true);
  });

  it('should have OpenRouter models disabled by default', () => {
    const orModels = defaultModels.filter(m => m.provider === 'openrouter');
    expect(orModels.length).toBeGreaterThan(0);
    expect(orModels.every(m => !m.enabled)).toBe(true);
  });

  it('should have unique IDs for all models', () => {
    const ids = defaultModels.map(m => m.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(ids.length);
  });
});

describe('defaultConfig', () => {
  it('should have whiteboard base URL', () => {
    expect(defaultConfig.whiteboard.baseUrl).toBe('https://whiteboard-75tz.onrender.com');
  });

  it('should have default runs set to 3', () => {
    expect(defaultConfig.defaults.runs).toBe(3);
  });

  it('should have 3 default judges', () => {
    expect(defaultConfig.defaults.judges).toHaveLength(3);
    expect(defaultConfig.defaults.judges).toContain('gpt4o');
    expect(defaultConfig.defaults.judges).toContain('claude-sonnet');
    expect(defaultConfig.defaults.judges).toContain('gemini-pro');
  });

  it('should support OpenRouter API key', () => {
    expect('openrouter' in defaultConfig.apiKeys).toBe(true);
  });
});

describe('validateConfig', () => {
  it('should return no errors for valid config', () => {
    const errors = validateConfig(defaultConfig);
    expect(errors).toHaveLength(0);
  });

  it('should return error when apiKeys is missing', () => {
    const config = { whiteboard: { baseUrl: 'http://test.com' } };
    const errors = validateConfig(config);
    expect(errors).toContain('Missing apiKeys configuration');
  });

  it('should return error when whiteboard.baseUrl is missing', () => {
    const config = { apiKeys: { openai: 'key' } };
    const errors = validateConfig(config);
    expect(errors).toContain('Missing whiteboard.baseUrl configuration');
  });
});

describe('getModelById', () => {
  it('should return model when ID exists', () => {
    const model = getModelById(defaultConfig, 'gpt4o');
    expect(model).toBeDefined();
    expect(model?.id).toBe('gpt4o');
    expect(model?.provider).toBe('openai');
  });

  it('should return OpenRouter model when ID exists', () => {
    const model = getModelById(defaultConfig, 'or-llama-70b');
    expect(model).toBeDefined();
    expect(model?.id).toBe('or-llama-70b');
    expect(model?.provider).toBe('openrouter');
  });

  it('should return undefined for non-existent ID', () => {
    const model = getModelById(defaultConfig, 'non-existent');
    expect(model).toBeUndefined();
  });
});

describe('getEnabledModels', () => {
  it('should return only enabled models (6 direct API models)', () => {
    const enabled = getEnabledModels(defaultConfig);
    expect(enabled).toHaveLength(6);
    expect(enabled.every(m => m.provider !== 'openrouter')).toBe(true);
  });

  it('should exclude disabled models', () => {
    const configWithDisabled: ConfigFile = {
      ...defaultConfig,
      models: [
        { id: 'gpt4o', provider: 'openai', model: 'gpt-4o', enabled: true },
        { id: 'gpt4o-mini', provider: 'openai', model: 'gpt-4o-mini', enabled: false },
        { id: 'or-llama', provider: 'openrouter', model: 'meta-llama/llama-3.3-70b', enabled: true },
      ],
    };
    const enabled = getEnabledModels(configWithDisabled);
    expect(enabled).toHaveLength(2);
    expect(enabled.map(m => m.id)).toContain('gpt4o');
    expect(enabled.map(m => m.id)).toContain('or-llama');
  });
});
