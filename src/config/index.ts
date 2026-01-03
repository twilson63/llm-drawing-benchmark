import { existsSync, readFileSync } from 'fs';
import { resolve } from 'path';
import { homedir } from 'os';
import type { ConfigFile } from '../types/index.js';
import { defaultConfig, validateConfig } from './schema.js';

const CONFIG_FILENAME = '.llm-draw-bench.json';

export function findConfigFile(): string | null {
  // Check current directory first
  const localConfig = resolve(process.cwd(), CONFIG_FILENAME);
  if (existsSync(localConfig)) {
    return localConfig;
  }
  
  // Check home directory
  const homeConfig = resolve(homedir(), CONFIG_FILENAME);
  if (existsSync(homeConfig)) {
    return homeConfig;
  }
  
  return null;
}

export function loadConfig(): ConfigFile {
  const configPath = findConfigFile();
  
  let fileConfig: Partial<ConfigFile> = {};
  
  if (configPath) {
    try {
      const content = readFileSync(configPath, 'utf-8');
      fileConfig = JSON.parse(content);
    } catch (error) {
      console.warn(`Warning: Could not parse config file at ${configPath}`);
    }
  }
  
  // Merge with defaults, preferring file config
  const config: ConfigFile = {
    apiKeys: {
      openai: fileConfig.apiKeys?.openai ?? defaultConfig.apiKeys.openai,
      anthropic: fileConfig.apiKeys?.anthropic ?? defaultConfig.apiKeys.anthropic,
      google: fileConfig.apiKeys?.google ?? defaultConfig.apiKeys.google,
      openrouter: fileConfig.apiKeys?.openrouter ?? defaultConfig.apiKeys.openrouter,
    },
    whiteboard: {
      baseUrl: fileConfig.whiteboard?.baseUrl ?? defaultConfig.whiteboard.baseUrl,
    },
    defaults: {
      runs: fileConfig.defaults?.runs ?? defaultConfig.defaults.runs,
      judges: fileConfig.defaults?.judges ?? defaultConfig.defaults.judges,
      output: fileConfig.defaults?.output ?? defaultConfig.defaults.output,
    },
    models: fileConfig.models ?? defaultConfig.models,
  };
  
  const errors = validateConfig(config);
  if (errors.length > 0) {
    console.warn('Configuration warnings:', errors.join(', '));
  }
  
  return config;
}

export function getModelById(config: ConfigFile, id: string) {
  return config.models.find(m => m.id === id);
}

export function getEnabledModels(config: ConfigFile) {
  return config.models.filter(m => m.enabled);
}

export { defaultConfig, defaultModels } from './schema.js';
