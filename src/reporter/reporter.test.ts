import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { existsSync, mkdirSync, writeFileSync, rmSync, readFileSync } from 'fs';
import { join } from 'path';
import { generateJsonReport } from './json.js';
import { generateMarkdownReport } from './markdown.js';
import type { BenchmarkResults } from '../types/index.js';

const TEST_OUTPUT_DIR = './test-results-temp';

const mockResults: BenchmarkResults = {
  benchmark: {
    version: '0.1-mvb',
    date: '2026-01-02T12:00:00Z',
    challenges: 2,
    runsPerChallenge: 3,
  },
  leaderboard: [
    { rank: 1, model: 'gpt4o', totalScore: 18.5, consistency: 0.92 },
    { rank: 2, model: 'claude-sonnet', totalScore: 17.8, consistency: 0.89 },
  ],
  results: {
    'gpt4o': {
      modelId: 'gpt4o',
      challenges: {
        'geo-esy-01': {
          challengeId: 'geo-esy-01',
          prompt: 'Draw a blue square',
          difficulty: 'esy',
          multiplier: 1.0,
          runs: [
            {
              run: 1,
              sessionId: 'gpt4o-geo-esy-01-r1',
              url: 'https://whiteboard-75tz.onrender.com/gpt4o-geo-esy-01-r1',
              elements: [],
              scores: {
                'gpt4o': { accuracy: 9, completeness: 10, clarity: 9, efficiency: 10, creativity: 7 },
              },
              aggregatedScore: 9.1,
              weightedScore: 9.1,
            },
          ],
          bestRun: 1,
          averageScore: 9.1,
        },
        'geo-med-01': {
          challengeId: 'geo-med-01',
          prompt: 'Draw 3 circles in a row, colored red, yellow, green',
          difficulty: 'med',
          multiplier: 1.5,
          runs: [
            {
              run: 1,
              sessionId: 'gpt4o-geo-med-01-r1',
              url: 'https://whiteboard-75tz.onrender.com/gpt4o-geo-med-01-r1',
              elements: [],
              scores: {
                'gpt4o': { accuracy: 8, completeness: 8, clarity: 8, efficiency: 8, creativity: 8 },
              },
              aggregatedScore: 8.0,
              weightedScore: 12.0,
            },
          ],
          bestRun: 1,
          averageScore: 9.4,
        },
      },
      totalScore: 18.5,
      consistency: 0.92,
    },
    'claude-sonnet': {
      modelId: 'claude-sonnet',
      challenges: {
        'geo-esy-01': {
          challengeId: 'geo-esy-01',
          prompt: 'Draw a blue square',
          difficulty: 'esy',
          multiplier: 1.0,
          runs: [
            {
              run: 1,
              sessionId: 'claude-sonnet-geo-esy-01-r1',
              url: 'https://whiteboard-75tz.onrender.com/claude-sonnet-geo-esy-01-r1',
              elements: [],
              scores: {
                'claude-sonnet': { accuracy: 9, completeness: 9, clarity: 9, efficiency: 9, creativity: 8 },
              },
              aggregatedScore: 8.85,
              weightedScore: 8.85,
            },
          ],
          bestRun: 1,
          averageScore: 8.85,
        },
      },
      totalScore: 17.8,
      consistency: 0.89,
    },
  },
};

describe('generateJsonReport', () => {
  beforeEach(() => {
    if (existsSync(TEST_OUTPUT_DIR)) {
      rmSync(TEST_OUTPUT_DIR, { recursive: true });
    }
  });

  afterEach(() => {
    if (existsSync(TEST_OUTPUT_DIR)) {
      rmSync(TEST_OUTPUT_DIR, { recursive: true });
    }
  });

  it('should create output directory if it does not exist', async () => {
    await generateJsonReport(mockResults, TEST_OUTPUT_DIR);
    expect(existsSync(TEST_OUTPUT_DIR)).toBe(true);
  });

  it('should create a JSON file with correct content', async () => {
    const filepath = await generateJsonReport(mockResults, TEST_OUTPUT_DIR);
    expect(existsSync(filepath)).toBe(true);
    
    const content = readFileSync(filepath, 'utf-8');
    const parsed = JSON.parse(content);
    
    expect(parsed.benchmark.version).toBe('0.1-mvb');
    expect(parsed.leaderboard).toHaveLength(2);
    expect(parsed.results.gpt4o).toBeDefined();
  });

  it('should use date-based filename', async () => {
    const filepath = await generateJsonReport(mockResults, TEST_OUTPUT_DIR);
    expect(filepath).toMatch(/results-\d{4}-\d{2}-\d{2}\.json$/);
  });
});

describe('generateMarkdownReport', () => {
  beforeEach(() => {
    if (existsSync(TEST_OUTPUT_DIR)) {
      rmSync(TEST_OUTPUT_DIR, { recursive: true });
    }
  });

  afterEach(() => {
    if (existsSync(TEST_OUTPUT_DIR)) {
      rmSync(TEST_OUTPUT_DIR, { recursive: true });
    }
  });

  it('should create output directory if it does not exist', async () => {
    await generateMarkdownReport(mockResults, TEST_OUTPUT_DIR);
    expect(existsSync(TEST_OUTPUT_DIR)).toBe(true);
  });

  it('should create a Markdown file', async () => {
    const filepath = await generateMarkdownReport(mockResults, TEST_OUTPUT_DIR);
    expect(existsSync(filepath)).toBe(true);
    expect(filepath).toMatch(/\.md$/);
  });

  it('should include title and metadata', async () => {
    const filepath = await generateMarkdownReport(mockResults, TEST_OUTPUT_DIR);
    const content = readFileSync(filepath, 'utf-8');
    
    expect(content).toContain('# LLM Drawing Benchmark Results');
    expect(content).toContain('**Version:** 0.1-mvb');
    expect(content).toContain('**Challenges:** 2');
  });

  it('should include leaderboard', async () => {
    const filepath = await generateMarkdownReport(mockResults, TEST_OUTPUT_DIR);
    const content = readFileSync(filepath, 'utf-8');
    
    expect(content).toContain('## Leaderboard');
    expect(content).toContain('gpt4o');
    expect(content).toContain('claude-sonnet');
    expect(content).toContain('18.50');
  });

  it('should include links to whiteboard sessions', async () => {
    const filepath = await generateMarkdownReport(mockResults, TEST_OUTPUT_DIR);
    const content = readFileSync(filepath, 'utf-8');
    
    expect(content).toContain('[View](https://whiteboard-75tz.onrender.com/gpt4o-geo-esy-01-r1)');
  });

  it('should group challenges by category', async () => {
    const filepath = await generateMarkdownReport(mockResults, TEST_OUTPUT_DIR);
    const content = readFileSync(filepath, 'utf-8');
    
    expect(content).toContain('### Geometric');
  });
});
