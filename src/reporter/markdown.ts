import { writeFileSync, mkdirSync, existsSync } from 'fs';
import { join } from 'path';
import type { BenchmarkResults, ModelResult, ChallengeResult } from '../types/index.js';

const categoryNames: Record<string, string> = {
  geo: 'Geometric',
  obj: 'Objects',
  dia: 'Diagrams',
  abs: 'Abstract',
  ins: 'Instructional',
};

const difficultyNames: Record<string, string> = {
  esy: 'Easy',
  med: 'Medium',
  hrd: 'Hard',
};

function formatScore(score: number): string {
  return score.toFixed(2);
}

function formatPercent(value: number): string {
  return `${(value * 100).toFixed(1)}%`;
}

function generateLeaderboard(results: BenchmarkResults): string {
  let md = '## Leaderboard\n\n';
  md += '| Rank | Model | Score | Consistency |\n';
  md += '|------|-------|-------|-------------|\n';
  
  for (const entry of results.leaderboard) {
    md += `| ${entry.rank} | ${entry.model} | ${formatScore(entry.totalScore)} | ${formatPercent(entry.consistency)} |\n`;
  }
  
  return md;
}

function generateModelSection(modelId: string, modelResult: ModelResult): string {
  let md = `## ${modelId}\n\n`;
  md += `**Total Score:** ${formatScore(modelResult.totalScore)} | `;
  md += `**Consistency:** ${formatPercent(modelResult.consistency)}\n\n`;
  
  // Group challenges by category
  const byCategory: Record<string, ChallengeResult[]> = {};
  
  for (const [challengeId, result] of Object.entries(modelResult.challenges)) {
    const category = challengeId.split('-')[0];
    if (!byCategory[category]) {
      byCategory[category] = [];
    }
    byCategory[category].push(result);
  }
  
  for (const [category, challenges] of Object.entries(byCategory)) {
    md += `### ${categoryNames[category] || category}\n\n`;
    md += '| Challenge | Prompt | Avg Score | Best Run |\n';
    md += '|-----------|--------|-----------|----------|\n';
    
    for (const result of challenges) {
      const bestRun = result.runs[result.bestRun - 1];
      const truncatedPrompt = result.prompt.length > 40 
        ? result.prompt.substring(0, 37) + '...' 
        : result.prompt;
      
      md += `| ${result.challengeId} | "${truncatedPrompt}" | ${formatScore(result.averageScore)} | [View](${bestRun.url}) |\n`;
    }
    
    md += '\n';
  }
  
  return md;
}

export async function generateMarkdownReport(
  results: BenchmarkResults,
  outputDir: string
): Promise<string> {
  // Ensure output directory exists
  if (!existsSync(outputDir)) {
    mkdirSync(outputDir, { recursive: true });
  }
  
  let md = '# LLM Drawing Benchmark Results\n\n';
  md += `**Date:** ${results.benchmark.date.split('T')[0]}\n`;
  md += `**Version:** ${results.benchmark.version}\n`;
  md += `**Challenges:** ${results.benchmark.challenges}\n`;
  md += `**Runs per Challenge:** ${results.benchmark.runsPerChallenge}\n\n`;
  md += '---\n\n';
  
  // Leaderboard
  md += generateLeaderboard(results);
  md += '\n---\n\n';
  
  // Detailed results per model
  for (const [modelId, modelResult] of Object.entries(results.results)) {
    md += generateModelSection(modelId, modelResult);
    md += '---\n\n';
  }
  
  const filename = `results-${new Date().toISOString().split('T')[0]}.md`;
  const filepath = join(outputDir, filename);
  
  writeFileSync(filepath, md);
  
  console.log(`Markdown report saved to: ${filepath}`);
  return filepath;
}
