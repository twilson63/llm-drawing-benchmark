import { writeFileSync, mkdirSync, existsSync } from 'fs';
import { join } from 'path';
import type { BenchmarkResults } from '../types/index.js';

export async function generateJsonReport(
  results: BenchmarkResults,
  outputDir: string
): Promise<string> {
  // Ensure output directory exists
  if (!existsSync(outputDir)) {
    mkdirSync(outputDir, { recursive: true });
  }
  
  const filename = `results-${new Date().toISOString().split('T')[0]}.json`;
  const filepath = join(outputDir, filename);
  
  writeFileSync(filepath, JSON.stringify(results, null, 2));
  
  console.log(`JSON report saved to: ${filepath}`);
  return filepath;
}
