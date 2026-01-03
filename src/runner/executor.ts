import type { 
  Challenge, 
  ConfigFile, 
  BenchmarkOptions, 
  RunResult, 
  ChallengeResult,
  WhiteboardElement 
} from '../types/index.js';
import { createModelProvider } from '../models/index.js';
import { WhiteboardClient } from '../whiteboard/index.js';
import { judgeDrawing } from '../judge/index.js';
import { BenchmarkProgress } from '../utils/progress.js';
import { avg, calculateWeightedScore } from '../utils/parsers.js';

export interface ExecutionContext {
  config: ConfigFile;
  options: BenchmarkOptions;
  whiteboard: WhiteboardClient;
  progress?: BenchmarkProgress;
}

export async function executeRun(
  ctx: ExecutionContext,
  modelId: string,
  challenge: Challenge,
  runNumber: number
): Promise<RunResult> {
  const { config, options, whiteboard, progress } = ctx;
  
  const modelConfig = config.models.find(m => m.id === modelId);
  if (!modelConfig) {
    throw new Error(`Model not found: ${modelId}`);
  }
  
  const provider = createModelProvider(modelConfig, config);
  const sessionId = whiteboard.generateSessionId(modelId, challenge.id, runNumber);
  const url = whiteboard.getSessionUrl(sessionId);
  
  progress?.startRun(runNumber);
  
  // Clear any existing elements in this session
  try {
    await whiteboard.clearSession(sessionId);
  } catch {
    // Session might not exist, that's fine
  }
  
  // Generate drawing
  let elements: WhiteboardElement[];
  try {
    progress?.updateRun(runNumber, 'Generating drawing...');
    elements = await provider.generateDrawing(challenge, sessionId);
  } catch (error) {
    progress?.failRun(runNumber, `Failed to generate: ${error}`);
    throw error;
  }
  
  // Submit to whiteboard
  try {
    progress?.updateRun(runNumber, `Submitting ${elements.length} elements...`);
    await whiteboard.createElements(sessionId, elements);
  } catch (error) {
    progress?.failRun(runNumber, `Failed to submit: ${error}`);
    throw error;
  }
  
  // Judge the drawing
  progress?.updateRun(runNumber, 'Judging...');
  const scores = await judgeDrawing(ctx, challenge, sessionId, elements);
  
  // Calculate aggregated score
  const judgeScoreArrays = Object.values(scores);
  const avgScores = {
    accuracy: avg(judgeScoreArrays.map(s => s.accuracy)),
    completeness: avg(judgeScoreArrays.map(s => s.completeness)),
    clarity: avg(judgeScoreArrays.map(s => s.clarity)),
    efficiency: avg(judgeScoreArrays.map(s => s.efficiency)),
    creativity: avg(judgeScoreArrays.map(s => s.creativity)),
  };
  
  const aggregatedScore = calculateWeightedScore(avgScores);
  const weightedScore = aggregatedScore * challenge.multiplier;
  
  progress?.completeRun(runNumber, weightedScore, url);
  
  return {
    run: runNumber,
    sessionId,
    url,
    elements,
    scores,
    aggregatedScore,
    weightedScore,
  };
}

export async function executeChallenge(
  ctx: ExecutionContext,
  modelId: string,
  challenge: Challenge
): Promise<ChallengeResult> {
  const { options } = ctx;
  const runs: RunResult[] = [];
  
  for (let i = 1; i <= options.runs; i++) {
    try {
      const result = await executeRun(ctx, modelId, challenge, i);
      runs.push(result);
    } catch (error) {
      // Error already logged, continue with remaining runs
    }
  }
  
  if (runs.length === 0) {
    throw new Error(`All runs failed for ${challenge.id}`);
  }
  
  // Find best run
  const bestRunIndex = runs.reduce((best, run, idx) => 
    run.weightedScore > runs[best].weightedScore ? idx : best, 0);
  
  // Calculate average
  const averageScore = avg(runs.map(r => r.weightedScore));
  
  return {
    challengeId: challenge.id,
    prompt: challenge.prompt,
    difficulty: challenge.difficulty,
    multiplier: challenge.multiplier,
    runs,
    bestRun: bestRunIndex + 1,
    averageScore,
  };
}
