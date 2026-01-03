import type { ConfigFile, ModelConfig } from '../types/index.js';

export const defaultModels: ModelConfig[] = [
  // Direct API providers
  { id: 'gpt4o', provider: 'openai', model: 'gpt-4o', enabled: true },
  { id: 'gpt4o-mini', provider: 'openai', model: 'gpt-4o-mini', enabled: true },
  { id: 'claude-sonnet', provider: 'anthropic', model: 'claude-sonnet-4-20250514', enabled: true },
  { id: 'claude-haiku', provider: 'anthropic', model: 'claude-3-5-haiku-20241022', enabled: true },
  { id: 'gemini-pro', provider: 'google', model: 'gemini-1.5-pro', enabled: true },
  { id: 'gemini-flash', provider: 'google', model: 'gemini-1.5-flash', enabled: true },
  
  // OpenRouter models (disabled by default - enable when using OpenRouter)
  { id: 'or-gpt4o', provider: 'openrouter', model: 'openai/gpt-4o', enabled: false },
  { id: 'or-gpt5', provider: 'openrouter', model: 'openai/gpt-5.2', enabled: false },
  { id: 'or-claude-sonnet', provider: 'openrouter', model: 'anthropic/claude-sonnet-4', enabled: false },
  { id: 'or-claude-opus', provider: 'openrouter', model: 'anthropic/claude-opus-4', enabled: false },
  { id: 'or-claude-opus-4-5', provider: 'openrouter', model: 'anthropic/claude-opus-4.5', enabled: false },
  { id: 'or-gemini-pro', provider: 'openrouter', model: 'google/gemini-pro-1.5', enabled: false },
  { id: 'or-llama-70b', provider: 'openrouter', model: 'meta-llama/llama-3.3-70b-instruct', enabled: false },
  { id: 'or-mistral-large', provider: 'openrouter', model: 'mistralai/mistral-large-2411', enabled: false },
  { id: 'or-deepseek-chat', provider: 'openrouter', model: 'deepseek/deepseek-chat', enabled: false },
  { id: 'or-qwen-72b', provider: 'openrouter', model: 'qwen/qwen-2.5-72b-instruct', enabled: false },
  { id: 'or-command-r-plus', provider: 'openrouter', model: 'cohere/command-r-plus', enabled: false },
  { id: 'or-kimi-k2', provider: 'openrouter', model: 'moonshotai/kimi-k2', enabled: false },
  { id: 'or-minimax-m2', provider: 'openrouter', model: 'minimax/minimax-m2.1', enabled: false },
  
  // Ollama Cloud models (requires OLLAMA_API_KEY from ollama.com)
  { id: 'ollama-gpt-oss', provider: 'ollama', model: 'gpt-oss:120b', enabled: false },
  { id: 'ollama-deepseek-v3', provider: 'ollama', model: 'deepseek-v3.2', enabled: false },
  { id: 'ollama-kimi-k2', provider: 'ollama', model: 'kimi-k2:1t', enabled: false },
  { id: 'ollama-kimi-thinking', provider: 'ollama', model: 'kimi-k2-thinking', enabled: false },
  { id: 'ollama-minimax', provider: 'ollama', model: 'minimax-m2.1', enabled: false },
  { id: 'ollama-gemini3', provider: 'ollama', model: 'gemini-3-flash-preview', enabled: false },
  { id: 'ollama-qwen3', provider: 'ollama', model: 'qwen3-coder:480b', enabled: false },
  { id: 'ollama-glm4', provider: 'ollama', model: 'glm-4.7', enabled: false },
  { id: 'ollama-devstral', provider: 'ollama', model: 'devstral-2:123b', enabled: false },
  
  // OpenCode Zen models (requires OPENCODE_API_KEY from opencode.ai)
  { id: 'zen-big-pickle', provider: 'opencode', model: 'big-pickle', enabled: false },
  { id: 'zen-grok-code', provider: 'opencode', model: 'grok-code', enabled: false },
  { id: 'zen-gpt5', provider: 'opencode', model: 'gpt-5.2', enabled: false },
  { id: 'zen-claude-opus', provider: 'opencode', model: 'claude-opus-4-5', enabled: false },
  { id: 'zen-gemini3', provider: 'opencode', model: 'gemini-3-flash', enabled: false },
  { id: 'zen-kimi-k2', provider: 'opencode', model: 'kimi-k2', enabled: false },
  { id: 'zen-glm4', provider: 'opencode', model: 'glm-4.7-free', enabled: false },
  { id: 'zen-minimax', provider: 'opencode', model: 'minimax-m2.1-free', enabled: false },
];

export const defaultConfig: ConfigFile = {
  apiKeys: {
    openai: process.env.OPENAI_API_KEY,
    anthropic: process.env.ANTHROPIC_API_KEY,
    google: process.env.GOOGLE_API_KEY,
    openrouter: process.env.OPENROUTER_API_KEY,
    ollama: process.env.OLLAMA_API_KEY,
    opencode: process.env.OPENCODE_API_KEY,
  },
  whiteboard: {
    baseUrl: 'https://whiteboard-75tz.onrender.com',
  },
  defaults: {
    runs: 3,
    judges: ['gpt4o', 'claude-sonnet', 'gemini-pro'],
    output: './results',
  },
  models: defaultModels,
};

export function validateConfig(config: Partial<ConfigFile>): string[] {
  const errors: string[] = [];
  
  if (!config.apiKeys) {
    errors.push('Missing apiKeys configuration');
  }
  
  if (!config.whiteboard?.baseUrl) {
    errors.push('Missing whiteboard.baseUrl configuration');
  }
  
  return errors;
}
