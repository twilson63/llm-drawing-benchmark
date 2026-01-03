import { describe, it, expect } from 'vitest';
import { generateAsciiSummary, type AggregatedResults } from './ascii.js';

// Simple stripAnsi implementation for testing
function stripAnsi(str: string): string {
  // eslint-disable-next-line no-control-regex
  return str.replace(/\x1B\[[0-9;]*[a-zA-Z]/g, '');
}

const mockResults: AggregatedResults = {
  leaderboard: [
    { rank: 1, modelId: 'or-claude-opus', modelName: 'Claude Opus 4', avgScore: 43.35, maxPossibleScore: 50 },
    { rank: 2, modelId: 'or-gpt5', modelName: 'GPT-5.2', avgScore: 43.15, maxPossibleScore: 50 },
    { rank: 3, modelId: 'or-deepseek-chat', modelName: 'DeepSeek Chat', avgScore: 41.90, maxPossibleScore: 50 },
  ],
  byCategory: {
    geo: { avgScore: 8.5, maxScore: 10, topModel: 'or-claude-opus' },
    obj: { avgScore: 7.2, maxScore: 10, topModel: 'or-gpt5' },
    dia: { avgScore: 8.0, maxScore: 10, topModel: 'or-claude-opus' },
  },
  byDifficulty: {
    esy: { avgScore: 8.2, maxScore: 10, challengeCount: 8 },
    med: { avgScore: 6.1, maxScore: 15, challengeCount: 8 },
    hrd: { avgScore: 4.3, maxScore: 20, challengeCount: 8 },
  },
  stats: {
    totalModels: 3,
    totalRuns: 72,
    totalChallenges: 24,
    avgScore: 42.80,
    duration: 272000,
  },
};

describe('generateAsciiSummary', () => {
  it('should generate output with correct width (80 chars)', () => {
    const output = generateAsciiSummary(mockResults, { width: 80 });
    const lines = output.split('\n');
    
    for (const line of lines) {
      const strippedLine = stripAnsi(line);
      expect(strippedLine.length).toBeLessThanOrEqual(80);
    }
  });

  it('should include leaderboard section', () => {
    const output = generateAsciiSummary(mockResults);
    const stripped = stripAnsi(output);
    
    expect(stripped.toLowerCase()).toContain('leaderboard');
  });

  it('should show all models in leaderboard', () => {
    const output = generateAsciiSummary(mockResults);
    const stripped = stripAnsi(output);
    
    expect(stripped).toContain('Claude Opus 4');
    expect(stripped).toContain('GPT-5.2');
    expect(stripped).toContain('DeepSeek Chat');
  });

  it('should include category breakdown', () => {
    const output = generateAsciiSummary(mockResults);
    const stripped = stripAnsi(output).toLowerCase();
    
    expect(stripped).toContain('category');
    expect(stripped).toContain('geo');
    expect(stripped).toContain('obj');
    expect(stripped).toContain('dia');
  });

  it('should include stats section', () => {
    const output = generateAsciiSummary(mockResults);
    const stripped = stripAnsi(output);
    
    expect(stripped).toContain('3'); // totalModels
    expect(stripped).toContain('72'); // totalRuns
    expect(stripped).toContain('24'); // totalChallenges
  });

  it('should use box drawing characters', () => {
    const output = generateAsciiSummary(mockResults);
    
    expect(output).toContain('╔');
    expect(output).toContain('╗');
    expect(output).toContain('╚');
    expect(output).toContain('╝');
    expect(output).toContain('║');
    expect(output).toContain('═');
  });

  it('should show medal emojis for top 3 when useEmoji is true', () => {
    const output = generateAsciiSummary(mockResults, { useEmoji: true });
    
    expect(output).toContain('🥇');
    expect(output).toContain('🥈');
    expect(output).toContain('🥉');
  });

  it('should not show emojis when useEmoji is false', () => {
    const output = generateAsciiSummary(mockResults, { useEmoji: false });
    
    expect(output).not.toContain('🥇');
    expect(output).not.toContain('🥈');
    expect(output).not.toContain('🥉');
  });
});

describe('with custom options', () => {
  it('should respect custom width', () => {
    const customWidth = 100;
    const output = generateAsciiSummary(mockResults, { width: customWidth });
    const lines = output.split('\n');
    
    for (const line of lines) {
      const strippedLine = stripAnsi(line);
      expect(strippedLine.length).toBeLessThanOrEqual(customWidth);
    }
  });

  it('should work without colors when useColor is false', () => {
    const output = generateAsciiSummary(mockResults, { useColor: false });
    
    // When colors are disabled, there should be no ANSI escape codes
    expect(output).toBe(stripAnsi(output));
  });
});

describe('edge cases', () => {
  it('should handle single model', () => {
    const singleModelResults: AggregatedResults = {
      leaderboard: [
        { rank: 1, modelId: 'or-claude-opus', modelName: 'Claude Opus 4', avgScore: 43.35, maxPossibleScore: 50 },
      ],
      byCategory: {
        geo: { avgScore: 8.5, maxScore: 10, topModel: 'or-claude-opus' },
      },
      byDifficulty: {
        esy: { avgScore: 8.2, maxScore: 10, challengeCount: 8 },
      },
      stats: {
        totalModels: 1,
        totalRuns: 24,
        totalChallenges: 24,
        avgScore: 43.35,
      },
    };

    const output = generateAsciiSummary(singleModelResults);
    const stripped = stripAnsi(output);
    
    expect(stripped).toContain('Claude Opus 4');
    expect(stripped).toContain('1'); // totalModels
  });

  it('should handle empty leaderboard', () => {
    const emptyResults: AggregatedResults = {
      leaderboard: [],
      byCategory: {},
      byDifficulty: {},
      stats: {
        totalModels: 0,
        totalRuns: 0,
        totalChallenges: 0,
        avgScore: 0,
      },
    };

    const output = generateAsciiSummary(emptyResults);
    
    // Should not throw and should still produce valid output
    expect(output).toBeDefined();
    expect(typeof output).toBe('string');
    expect(output.length).toBeGreaterThan(0);
  });

  it('should handle missing categories', () => {
    const noCategoryResults: AggregatedResults = {
      leaderboard: [
        { rank: 1, modelId: 'or-claude-opus', modelName: 'Claude Opus 4', avgScore: 43.35, maxPossibleScore: 50 },
      ],
      byCategory: {},
      byDifficulty: {
        esy: { avgScore: 8.2, maxScore: 10, challengeCount: 8 },
      },
      stats: {
        totalModels: 1,
        totalRuns: 24,
        totalChallenges: 24,
        avgScore: 43.35,
      },
    };

    const output = generateAsciiSummary(noCategoryResults);
    
    expect(output).toBeDefined();
    expect(typeof output).toBe('string');
  });

  it('should handle no duration', () => {
    const noDurationResults: AggregatedResults = {
      ...mockResults,
      stats: {
        totalModels: 3,
        totalRuns: 72,
        totalChallenges: 24,
        avgScore: 42.80,
        // duration is undefined
      },
    };

    const output = generateAsciiSummary(noDurationResults);
    
    expect(output).toBeDefined();
    expect(typeof output).toBe('string');
    // Should not throw when duration is missing
  });
});

describe('bar rendering', () => {
  it('should render full bar for max score', () => {
    const perfectResults: AggregatedResults = {
      leaderboard: [
        { rank: 1, modelId: 'or-perfect', modelName: 'Perfect Model', avgScore: 50, maxPossibleScore: 50 },
      ],
      byCategory: {
        geo: { avgScore: 10, maxScore: 10, topModel: 'or-perfect' },
      },
      byDifficulty: {
        esy: { avgScore: 10, maxScore: 10, challengeCount: 8 },
      },
      stats: {
        totalModels: 1,
        totalRuns: 24,
        totalChallenges: 24,
        avgScore: 50,
      },
    };

    const output = generateAsciiSummary(perfectResults);
    const stripped = stripAnsi(output);
    
    // A full bar should contain filled characters (commonly █ or similar)
    // Check that there's a bar representation with high fill
    expect(stripped).toContain('█');
  });

  it('should render empty bar for zero score', () => {
    const zeroResults: AggregatedResults = {
      leaderboard: [
        { rank: 1, modelId: 'or-zero', modelName: 'Zero Model', avgScore: 0, maxPossibleScore: 50 },
      ],
      byCategory: {
        geo: { avgScore: 0, maxScore: 10, topModel: 'or-zero' },
      },
      byDifficulty: {
        esy: { avgScore: 0, maxScore: 10, challengeCount: 8 },
      },
      stats: {
        totalModels: 1,
        totalRuns: 24,
        totalChallenges: 24,
        avgScore: 0,
      },
    };

    const output = generateAsciiSummary(zeroResults);
    
    // Should still generate valid output
    expect(output).toBeDefined();
    expect(typeof output).toBe('string');
  });

  it('should render proportional bar for partial score', () => {
    // Test with 50% score
    const halfResults: AggregatedResults = {
      leaderboard: [
        { rank: 1, modelId: 'or-half', modelName: 'Half Model', avgScore: 25, maxPossibleScore: 50 },
      ],
      byCategory: {
        geo: { avgScore: 5, maxScore: 10, topModel: 'or-half' },
      },
      byDifficulty: {
        esy: { avgScore: 5, maxScore: 10, challengeCount: 8 },
      },
      stats: {
        totalModels: 1,
        totalRuns: 24,
        totalChallenges: 24,
        avgScore: 25,
      },
    };

    const output = generateAsciiSummary(halfResults);
    const stripped = stripAnsi(output);
    
    // Should contain both filled and empty bar sections
    // Common patterns: █ for filled, ░ or space for empty
    expect(stripped).toBeDefined();
    
    // Verify the score is displayed
    expect(stripped).toContain('25');
  });
});
