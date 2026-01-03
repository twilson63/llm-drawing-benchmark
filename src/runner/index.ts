import type { 
  Challenge, 
  ConfigFile, 
  BenchmarkOptions, 
  BenchmarkResults,
  ModelResult 
} from '../types/index.js';
import { WhiteboardClient } from '../whiteboard/index.js';
import { executeChallenge, ExecutionContext } from './executor.js';
import { BenchmarkProgress } from '../utils/progress.js';
import { calculateConsistency } from '../utils/parsers.js';

export async function runBenchmark(
  config: ConfigFile,
  options: BenchmarkOptions,
  challenges: Challenge[]
): Promise<BenchmarkResults> {
  const whiteboard = new WhiteboardClient(config.whiteboard.baseUrl);
  
  const progress = new BenchmarkProgress(
    options.models.length,
    challenges.length,
    options.runs,
    options.verbose
  );
  
  const ctx: ExecutionContext = {
    config,
    options,
    whiteboard,
    progress,
  };
  
  const results: Record<string, ModelResult> = {};
  
  progress.start();
  
  for (const modelId of options.models) {
    progress.startModel(modelId);
    
    const challengeResults: ModelResult['challenges'] = {};
    let totalScore = 0;
    const scores: number[] = [];
    
    for (const challenge of challenges) {
      progress.startChallenge(challenge.id, challenge.prompt);
      
      try {
        const result = await executeChallenge(ctx, modelId, challenge);
        challengeResults[challenge.id] = result;
        totalScore += result.averageScore;
        scores.push(...result.runs.map(r => r.weightedScore));
        
        progress.completeChallenge(
          challenge.id,
          result.averageScore,
          result.runs[result.bestRun - 1].url
        );
      } catch (error) {
        // Error already logged by executor
      }
    }
    
    const consistency = calculateConsistency(scores);
    
    results[modelId] = {
      modelId,
      challenges: challengeResults,
      totalScore,
      consistency,
    };
    
    progress.completeModel(modelId, totalScore, consistency);
  }
  
  progress.complete();
  
  // Build leaderboard
  const leaderboard = Object.values(results)
    .sort((a, b) => b.totalScore - a.totalScore)
    .map((result, index) => ({
      rank: index + 1,
      model: result.modelId,
      totalScore: result.totalScore,
      consistency: result.consistency,
    }));
  
  return {
    benchmark: {
      version: '0.1-mvb',
      date: new Date().toISOString(),
      challenges: challenges.length,
      runsPerChallenge: options.runs,
    },
    leaderboard,
    results,
  };
}

export { executeChallenge, executeRun } from './executor.js';
export type { ExecutionContext } from './executor.js';
