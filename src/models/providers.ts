import { generateText } from 'ai';
import { createOpenAI } from '@ai-sdk/openai';
import { createAnthropic } from '@ai-sdk/anthropic';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { createOpenAICompatible } from '@ai-sdk/openai-compatible';
import type { ConfigFile, ModelConfig, WhiteboardElement, Challenge } from '../types/index.js';

export interface ModelProvider {
  id: string;
  generateDrawing(challenge: Challenge, sessionId: string): Promise<WhiteboardElement[]>;
}

const DRAWING_SYSTEM_PROMPT = `You are a drawing agent that creates visual representations using a whiteboard API.

You must respond with ONLY a valid JSON array of drawing elements. No explanation, no markdown, just the JSON array.

Available element types:
- rectangle: { "type": "rectangle", "x": number, "y": number, "width": number, "height": number, "color": "#hex", "strokeWidth": number }
- circle: { "type": "circle", "cx": number, "cy": number, "radius": number, "color": "#hex", "strokeWidth": number }
- line: { "type": "line", "x1": number, "y1": number, "x2": number, "y2": number, "color": "#hex", "strokeWidth": number }
- arrow: { "type": "arrow", "x1": number, "y1": number, "x2": number, "y2": number, "color": "#hex", "strokeWidth": number, "arrowStyle": "single"|"double" }
- pen: { "type": "pen", "points": [{"x": number, "y": number}, ...], "color": "#hex", "strokeWidth": number }
- text: { "type": "text", "x": number, "y": number, "text": "string", "fontSize": number, "color": "#hex" }
- note: { "type": "note", "x": number, "y": number, "text": "string", "width": number, "height": number, "backgroundColor": "#hex" }

Canvas bounds: x: 100-800, y: 80-500
Keep your drawing within these bounds for best visibility.

Color palette: #000000, #FFFFFF, #e74c3c, #3498db, #2ecc71, #f1c40f, #e67e22, #9b59b6, #1abc9c, #2c3e50, #8B4513, #e91e63`;

function buildDrawingPrompt(challenge: Challenge): string {
  return `Create a drawing for the following prompt:

"${challenge.prompt}"

Respond with ONLY a JSON array of elements. No explanation or markdown.`;
}

function parseElements(text: string): WhiteboardElement[] {
  // Try to extract JSON array from response
  let jsonStr = text.trim();
  
  // Remove markdown code blocks if present
  if (jsonStr.startsWith('```')) {
    jsonStr = jsonStr.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
  }
  
  // Find JSON array in the text
  const arrayMatch = jsonStr.match(/\[[\s\S]*\]/);
  if (arrayMatch) {
    jsonStr = arrayMatch[0];
  }
  
  try {
    const elements = JSON.parse(jsonStr);
    if (!Array.isArray(elements)) {
      throw new Error('Response is not an array');
    }
    return elements as WhiteboardElement[];
  } catch (error) {
    // Try to repair truncated JSON by closing open brackets
    const repaired = tryRepairTruncatedJson(jsonStr);
    if (repaired) {
      try {
        const elements = JSON.parse(repaired);
        if (Array.isArray(elements)) {
          console.warn('Recovered truncated JSON, got', elements.length, 'elements');
          return elements as WhiteboardElement[];
        }
      } catch {
        // Repair didn't work
      }
    }
    console.error('Failed to parse elements:', text.substring(0, 200));
    throw new Error(`Failed to parse drawing elements: ${error}`);
  }
}

/**
 * Attempt to repair truncated JSON by removing incomplete last element
 * and closing brackets
 */
function tryRepairTruncatedJson(jsonStr: string): string | null {
  // Find the last complete object (ends with })
  const lastCompleteObj = jsonStr.lastIndexOf('}');
  if (lastCompleteObj === -1) return null;
  
  // Check if there's an incomplete object after the last complete one
  const afterLast = jsonStr.substring(lastCompleteObj + 1).trim();
  if (afterLast.startsWith(',') || afterLast.startsWith('{')) {
    // Truncate at the last complete object and close the array
    let repaired = jsonStr.substring(0, lastCompleteObj + 1);
    // Remove trailing comma if present
    repaired = repaired.replace(/,\s*$/, '');
    // Close the array
    if (!repaired.endsWith(']')) {
      repaired += ']';
    }
    return repaired;
  }
  
  return null;
}

/**
 * Create OpenRouter provider using OpenAI-compatible API
 */
function createOpenRouterProvider(apiKey: string) {
  return createOpenAICompatible({
    name: 'openrouter',
    baseURL: 'https://openrouter.ai/api/v1',
    apiKey,
    headers: {
      'HTTP-Referer': 'https://github.com/llm-drawing-benchmark',
      'X-Title': 'LLM Drawing Benchmark',
    },
  });
}

/**
 * Create Ollama provider using OpenAI-compatible API
 * Supports both local (http://localhost:11434) and cloud (https://ollama.com)
 */
function createOllamaProvider(apiKey?: string) {
  // If API key is provided, use Ollama Cloud
  if (apiKey) {
    return createOpenAICompatible({
      name: 'ollama-cloud',
      baseURL: 'https://ollama.com/v1',
      apiKey,
    });
  }
  // Otherwise use local Ollama
  const baseUrl = process.env.OLLAMA_BASE_URL || 'http://localhost:11434/v1';
  return createOpenAICompatible({
    name: 'ollama',
    baseURL: baseUrl,
    apiKey: 'ollama', // Local Ollama doesn't need a real API key
  });
}

/**
 * Create OpenCode Zen provider
 * https://opencode.ai/docs/zen/
 */
function createOpenCodeProvider(apiKey: string) {
  return createOpenAICompatible({
    name: 'opencode-zen',
    baseURL: 'https://opencode.ai/zen/v1',
    apiKey,
  });
}

export function createModelProvider(
  modelConfig: ModelConfig,
  config: ConfigFile
): ModelProvider {
  const { id, provider, model } = modelConfig;
  
  let aiModel: any;
  
  switch (provider) {
    case 'openai': {
      const openai = createOpenAI({
        apiKey: config.apiKeys.openai,
      });
      aiModel = openai(model);
      break;
    }
    case 'anthropic': {
      const anthropic = createAnthropic({
        apiKey: config.apiKeys.anthropic,
      });
      aiModel = anthropic(model);
      break;
    }
    case 'google': {
      const google = createGoogleGenerativeAI({
        apiKey: config.apiKeys.google,
      });
      aiModel = google(model);
      break;
    }
    case 'openrouter': {
      if (!config.apiKeys.openrouter) {
        throw new Error('OpenRouter API key not configured');
      }
      const openrouter = createOpenRouterProvider(config.apiKeys.openrouter);
      aiModel = openrouter(model);
      break;
    }
    case 'ollama': {
      const ollamaApiKey = config.apiKeys.ollama || process.env.OLLAMA_API_KEY;
      const ollama = createOllamaProvider(ollamaApiKey);
      aiModel = ollama(model);
      break;
    }
    case 'opencode': {
      const opencodeApiKey = config.apiKeys.opencode || process.env.OPENCODE_API_KEY;
      if (!opencodeApiKey) {
        throw new Error('OpenCode Zen API key not configured. Get one at https://opencode.ai/auth');
      }
      const opencode = createOpenCodeProvider(opencodeApiKey);
      aiModel = opencode(model);
      break;
    }
    default:
      throw new Error(`Unknown provider: ${provider}`);
  }
  
  return {
    id,
    async generateDrawing(challenge: Challenge, sessionId: string): Promise<WhiteboardElement[]> {
      const { text } = await generateText({
        model: aiModel,
        system: DRAWING_SYSTEM_PROMPT,
        prompt: buildDrawingPrompt(challenge),
        maxOutputTokens: 8192,
        temperature: 0.7,
      });
      
      return parseElements(text);
    },
  };
}

export function createAllProviders(config: ConfigFile): Map<string, ModelProvider> {
  const providers = new Map<string, ModelProvider>();
  
  for (const modelConfig of config.models) {
    if (modelConfig.enabled) {
      try {
        const provider = createModelProvider(modelConfig, config);
        providers.set(modelConfig.id, provider);
      } catch (error) {
        console.warn(`Failed to create provider for ${modelConfig.id}:`, error);
      }
    }
  }
  
  return providers;
}
