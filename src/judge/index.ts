import { generateText } from 'ai';
import { createOpenAI } from '@ai-sdk/openai';
import { createAnthropic } from '@ai-sdk/anthropic';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { createOpenAICompatible } from '@ai-sdk/openai-compatible';
import type { Challenge, ConfigFile, JudgeScores, WhiteboardElement } from '../types/index.js';
import type { ExecutionContext } from '../runner/executor.js';
import { JUDGE_SYSTEM_PROMPT, buildJudgePrompt } from './prompts.js';

interface JudgeResponse extends JudgeScores {
  reasoning?: string;
}

function parseJudgeResponse(text: string): JudgeScores {
  let jsonStr = text.trim();
  
  // Remove markdown code blocks if present
  if (jsonStr.startsWith('```')) {
    jsonStr = jsonStr.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
  }
  
  // Find JSON object in the text
  const objectMatch = jsonStr.match(/\{[\s\S]*\}/);
  if (objectMatch) {
    jsonStr = objectMatch[0];
  }
  
  try {
    const response: JudgeResponse = JSON.parse(jsonStr);
    
    // Validate and clamp scores to 0-10
    const clamp = (n: number) => Math.max(0, Math.min(10, n));
    
    return {
      accuracy: clamp(response.accuracy ?? 5),
      completeness: clamp(response.completeness ?? 5),
      clarity: clamp(response.clarity ?? 5),
      efficiency: clamp(response.efficiency ?? 5),
      creativity: clamp(response.creativity ?? 5),
    };
  } catch (error) {
    console.error('Failed to parse judge response:', text.substring(0, 200));
    // Return neutral scores on parse failure
    return {
      accuracy: 5,
      completeness: 5,
      clarity: 5,
      efficiency: 5,
      creativity: 5,
    };
  }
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

async function runJudge(
  config: ConfigFile,
  judgeId: string,
  challenge: Challenge,
  elements: WhiteboardElement[]
): Promise<JudgeScores> {
  const modelConfig = config.models.find(m => m.id === judgeId);
  if (!modelConfig) {
    throw new Error(`Judge model not found: ${judgeId}`);
  }
  
  let aiModel: any;
  
  switch (modelConfig.provider) {
    case 'openai': {
      const openai = createOpenAI({ apiKey: config.apiKeys.openai });
      aiModel = openai(modelConfig.model);
      break;
    }
    case 'anthropic': {
      const anthropic = createAnthropic({ apiKey: config.apiKeys.anthropic });
      aiModel = anthropic(modelConfig.model);
      break;
    }
    case 'google': {
      const google = createGoogleGenerativeAI({ apiKey: config.apiKeys.google });
      aiModel = google(modelConfig.model);
      break;
    }
    case 'openrouter': {
      if (!config.apiKeys.openrouter) {
        throw new Error('OpenRouter API key not configured');
      }
      const openrouter = createOpenRouterProvider(config.apiKeys.openrouter);
      aiModel = openrouter(modelConfig.model);
      break;
    }
    default:
      throw new Error(`Unknown provider: ${modelConfig.provider}`);
  }
  
  const { text } = await generateText({
    model: aiModel,
    system: JUDGE_SYSTEM_PROMPT,
    prompt: buildJudgePrompt(challenge, elements),
    maxOutputTokens: 1024,
    temperature: 0.3, // Lower temperature for more consistent judging
  });
  
  return parseJudgeResponse(text);
}

export async function judgeDrawing(
  ctx: ExecutionContext,
  challenge: Challenge,
  sessionId: string,
  elements: WhiteboardElement[]
): Promise<Record<string, JudgeScores>> {
  const { config, options } = ctx;
  const scores: Record<string, JudgeScores> = {};
  
  if (options.verbose) {
    console.log(`    Judging with: ${options.judges.join(', ')}`);
  }
  
  for (const judgeId of options.judges) {
    try {
      scores[judgeId] = await runJudge(config, judgeId, challenge, elements);
      
      if (options.verbose) {
        const s = scores[judgeId];
        console.log(`      ${judgeId}: A=${s.accuracy} C=${s.completeness} Cl=${s.clarity} E=${s.efficiency} Cr=${s.creativity}`);
      }
    } catch (error) {
      console.error(`      ${judgeId}: Failed to judge - ${error}`);
      // Use neutral scores on failure
      scores[judgeId] = {
        accuracy: 5,
        completeness: 5,
        clarity: 5,
        efficiency: 5,
        creativity: 5,
      };
    }
  }
  
  return scores;
}

export { JUDGE_SYSTEM_PROMPT, buildJudgePrompt } from './prompts.js';
