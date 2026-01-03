import type { BenchmarkResults, ChallengeResult } from '../types/index.js';

/**
 * Aggregated results for the ASCII reporter
 */
export interface AggregatedResults {
  leaderboard: Array<{
    rank: number;
    modelId: string;
    modelName: string;
    avgScore: number;
    maxPossibleScore: number;
  }>;
  byCategory: Record<string, {
    avgScore: number;
    maxScore: number;
    topModel: string;
  }>;
  byDifficulty: Record<string, {
    avgScore: number;
    maxScore: number;
    challengeCount: number;
  }>;
  stats: {
    totalModels: number;
    totalRuns: number;
    totalChallenges: number;
    avgScore: number;
    duration?: number;
  };
}

/**
 * Model ID to display name mapping
 */
const MODEL_DISPLAY_NAMES: Record<string, string> = {
  'or-gpt5': 'GPT-5.2',
  'or-claude-opus': 'Claude Opus 4',
  'or-claude-opus-4-5': 'Claude Opus 4.5',
  'or-deepseek-chat': 'DeepSeek Chat',
  'or-kimi-k2': 'Kimi K2',
  'or-minimax-m2': 'MiniMax M2.1',
  'gpt4o': 'GPT-4o',
  'gpt4o-mini': 'GPT-4o Mini',
  'claude-sonnet': 'Claude Sonnet',
  'claude-haiku': 'Claude Haiku',
  'gemini-pro': 'Gemini Pro',
  'gemini-flash': 'Gemini Flash',
  // Ollama Cloud
  'ollama-gpt-oss': 'GPT-OSS 120B',
  'ollama-deepseek-v3': 'DeepSeek V3.2',
  'ollama-kimi-thinking': 'Kimi K2 Thinking',
  'ollama-gemini3': 'Gemini 3 Flash',
  // OpenCode Zen
  'zen-big-pickle': 'Big Pickle',
  'zen-grok-code': 'Grok Code',
  'zen-gpt5': 'GPT-5.2 (Zen)',
  'zen-claude-opus': 'Claude Opus 4.5 (Zen)',
  'zen-gemini3': 'Gemini 3 Flash (Zen)',
  'zen-kimi-k2': 'Kimi K2 (Zen)',
  'zen-glm4': 'GLM 4.7',
  'zen-minimax': 'MiniMax M2.1 (Zen)',
};

/**
 * Get a friendly display name for a model ID
 */
function getDisplayName(modelId: string): string {
  return MODEL_DISPLAY_NAMES[modelId] ?? modelId;
}

/**
 * Get the score multiplier for a difficulty level
 */
function getDifficultyMultiplier(difficulty: string): number {
  switch (difficulty) {
    case 'esy': return 1.0;
    case 'med': return 1.5;
    case 'hrd': return 2.0;
    default: return 1.0;
  }
}

/**
 * Extract category from challenge ID (first 3 chars)
 * e.g., "geo-esy-01" -> "geo"
 */
function extractCategory(challengeId: string): string {
  return challengeId.slice(0, 3);
}

/**
 * Extract difficulty from challenge ID (chars 4-6)
 * e.g., "geo-esy-01" -> "esy"
 */
function extractDifficulty(challengeId: string): string {
  return challengeId.slice(4, 7);
}

/**
 * Calculate max possible score from all challenges
 * Max score per challenge = 10 * multiplier
 */
function calculateMaxPossibleScore(results: BenchmarkResults): number {
  const modelIds = Object.keys(results.results);
  if (modelIds.length === 0) return 0;

  // Use first model's challenges to get the multipliers
  const firstModel = results.results[modelIds[0]];
  if (!firstModel) return 0;

  let maxScore = 0;
  for (const challenge of Object.values(firstModel.challenges)) {
    maxScore += 10 * challenge.multiplier;
  }
  return maxScore;
}

/**
 * Aggregate benchmark results for reporting
 */
export function aggregateResults(
  results: BenchmarkResults,
  duration?: number
): AggregatedResults {
  const modelIds = Object.keys(results.results);
  const totalModels = modelIds.length;
  const totalChallenges = results.benchmark.challenges;
  const runsPerChallenge = results.benchmark.runsPerChallenge;
  const maxPossibleScore = calculateMaxPossibleScore(results);

  // Build leaderboard from existing data
  const leaderboard = results.leaderboard.map(entry => ({
    rank: entry.rank,
    modelId: entry.model,
    modelName: getDisplayName(entry.model),
    avgScore: entry.totalScore,
    maxPossibleScore,
  }));

  // Aggregate by category
  const byCategory = aggregateByCategory(results);

  // Aggregate by difficulty
  const byDifficulty = aggregateByDifficulty(results);

  // Calculate overall stats
  const totalScores = modelIds.map(id => results.results[id].totalScore);
  const avgScore = totalScores.length > 0
    ? totalScores.reduce((a, b) => a + b, 0) / totalScores.length
    : 0;

  return {
    leaderboard,
    byCategory,
    byDifficulty,
    stats: {
      totalModels,
      totalRuns: totalModels * totalChallenges * runsPerChallenge,
      totalChallenges,
      avgScore,
      duration,
    },
  };
}

/**
 * Aggregate results by category
 */
function aggregateByCategory(
  results: BenchmarkResults
): Record<string, { avgScore: number; maxScore: number; topModel: string }> {
  const modelIds = Object.keys(results.results);
  if (modelIds.length === 0) return {};

  // Collect all challenges grouped by category
  const categoryData: Record<string, {
    scores: number[];
    multipliers: number[];
    modelScores: Record<string, number>;
  }> = {};

  for (const modelId of modelIds) {
    const modelResult = results.results[modelId];
    
    for (const challenge of Object.values(modelResult.challenges)) {
      const category = extractCategory(challenge.challengeId);
      
      if (!categoryData[category]) {
        categoryData[category] = {
          scores: [],
          multipliers: [],
          modelScores: {},
        };
      }

      categoryData[category].scores.push(challenge.averageScore);
      categoryData[category].multipliers.push(challenge.multiplier);
      
      // Accumulate model's score in this category
      if (!categoryData[category].modelScores[modelId]) {
        categoryData[category].modelScores[modelId] = 0;
      }
      categoryData[category].modelScores[modelId] += challenge.averageScore * challenge.multiplier;
    }
  }

  // Calculate aggregated values for each category
  const byCategory: Record<string, { avgScore: number; maxScore: number; topModel: string }> = {};

  for (const [category, data] of Object.entries(categoryData)) {
    const avgScore = data.scores.length > 0
      ? data.scores.reduce((a, b) => a + b, 0) / data.scores.length
      : 0;

    // Max score = number of challenges in category * 10 * average multiplier
    // Since each model has same challenges, divide by number of models to get per-challenge count
    const challengeCount = data.multipliers.length / modelIds.length;
    const avgMultiplier = data.multipliers.length > 0
      ? data.multipliers.reduce((a, b) => a + b, 0) / data.multipliers.length
      : 1;
    const maxScore = challengeCount * 10 * avgMultiplier;

    // Find top model in this category
    let topModel = '';
    let topScore = -Infinity;
    for (const [modelId, score] of Object.entries(data.modelScores)) {
      if (score > topScore) {
        topScore = score;
        topModel = modelId;
      }
    }

    byCategory[category] = {
      avgScore,
      maxScore,
      topModel,
    };
  }

  return byCategory;
}

/**
 * Aggregate results by difficulty
 */
function aggregateByDifficulty(
  results: BenchmarkResults
): Record<string, { avgScore: number; maxScore: number; challengeCount: number }> {
  const modelIds = Object.keys(results.results);
  if (modelIds.length === 0) return {};

  // Collect all challenges grouped by difficulty
  const difficultyData: Record<string, {
    scores: number[];
    challengeIds: Set<string>;
  }> = {};

  for (const modelId of modelIds) {
    const modelResult = results.results[modelId];
    
    for (const challenge of Object.values(modelResult.challenges)) {
      const difficulty = extractDifficulty(challenge.challengeId);
      
      if (!difficultyData[difficulty]) {
        difficultyData[difficulty] = {
          scores: [],
          challengeIds: new Set(),
        };
      }

      difficultyData[difficulty].scores.push(challenge.averageScore);
      difficultyData[difficulty].challengeIds.add(challenge.challengeId);
    }
  }

  // Calculate aggregated values for each difficulty
  const byDifficulty: Record<string, { avgScore: number; maxScore: number; challengeCount: number }> = {};

  for (const [difficulty, data] of Object.entries(difficultyData)) {
    const avgScore = data.scores.length > 0
      ? data.scores.reduce((a, b) => a + b, 0) / data.scores.length
      : 0;

    const multiplier = getDifficultyMultiplier(difficulty);
    const maxScore = 10 * multiplier;
    const challengeCount = data.challengeIds.size;

    byDifficulty[difficulty] = {
      avgScore,
      maxScore,
      challengeCount,
    };
  }

  return byDifficulty;
}
