# Feature: ASCII Infographic Summary

**Status: ✅ IMPLEMENTED** (2026-01-02)

## Overview

Generate a visually appealing ASCII art infographic at the end of each benchmark run, displaying results in a format that's both informative and aesthetically pleasing in the terminal.

## Goals

- Provide instant visual feedback when benchmark completes
- Make results scannable at a glance
- Work in any terminal (no special fonts/colors required, but support colors when available)
- Be shareable as plain text (copy/paste friendly)

## Design

### Layout Structure

```
╔══════════════════════════════════════════════════════════════════════════════╗
║                     🏆  LLM DRAWING BENCHMARK RESULTS  🏆                     ║
║                           2026-01-02 • 24 challenges                         ║
╠══════════════════════════════════════════════════════════════════════════════╣
║                                                                              ║
║  LEADERBOARD                                                                 ║
║  ───────────────────────────────────────────────────────────────────────────║
║  #1  Claude Opus 4      ████████████████████████████████████████░░  43.35   ║
║  #2  GPT-5.2            ███████████████████████████████████████░░░  43.15   ║
║  #3  DeepSeek Chat      ██████████████████████████████████████░░░░  41.90   ║
║  #4  Kimi K2            ██████████████████████████████░░░░░░░░░░░░  35.25   ║
║  #5  MiniMax M2.1       █████████████████████░░░░░░░░░░░░░░░░░░░░░  25.80   ║
║                                                                              ║
╠══════════════════════════════════════════════════════════════════════════════╣
║                                                                              ║
║  CATEGORY BREAKDOWN                        DIFFICULTY SUMMARY                ║
║  ─────────────────────                     ───────────────────                ║
║  geo  Geometric    ███████░░░  72%         Easy   ████████░░  82%            ║
║  obj  Objects      ██████░░░░  65%         Medium ██████░░░░  61%            ║
║  dia  Diagrams     ████████░░  78%         Hard   ████░░░░░░  43%            ║
║  cht  Charts       █████░░░░░  58%                                           ║
║  arc  Architecture ███████░░░  71%                                           ║
║  inf  Infographics ██████░░░░  62%         STATS                             ║
║  abs  Abstract     ████░░░░░░  45%         ─────                              ║
║  ins  Instructional████████░░  76%         Models tested:  5                 ║
║                                            Total runs:     120               ║
║                                            Avg score:      37.89             ║
║                                            Duration:       4m 32s            ║
║                                                                              ║
╠══════════════════════════════════════════════════════════════════════════════╣
║                                                                              ║
║  TOP PERFORMERS BY CATEGORY                                                  ║
║  ─────────────────────────────────────────────────────────────────────────── ║
║  geo ★ Claude Opus    obj ★ GPT-5.2        dia ★ Claude Opus                 ║
║  cht ★ DeepSeek       arc ★ Claude Opus    inf ★ GPT-5.2                     ║
║  abs ★ GPT-5.2        ins ★ DeepSeek                                         ║
║                                                                              ║
╚══════════════════════════════════════════════════════════════════════════════╝

  📊 Full report: ./results/benchmark-2026-01-02.md
  🎨 View drawings: https://whiteboard-75tz.onrender.com/or-gpt5-geo-esy-01-r1
```

### Components

1. **Header** - Title, date, challenge count
2. **Leaderboard** - Ranked models with bar visualization
3. **Category Breakdown** - Performance by challenge category
4. **Difficulty Summary** - Performance by difficulty level
5. **Stats Box** - Quick metrics (models, runs, duration)
6. **Top Performers** - Best model per category
7. **Footer** - Links to full report and drawings

## Implementation Plan

### Phase 1: Core ASCII Renderer

**File:** `src/reporter/ascii.ts`

```typescript
interface AsciiOptions {
  width?: number;           // Terminal width (default: 80)
  useColor?: boolean;       // Use ANSI colors (default: auto-detect)
  useEmoji?: boolean;       // Use emoji (default: true)
  style?: 'box' | 'minimal' | 'fancy';
}

export function generateAsciiSummary(
  results: BenchmarkResults,
  options?: AsciiOptions
): string;
```

**Tasks:**
- [ ] Create `src/reporter/ascii.ts`
- [ ] Implement box drawing utilities (borders, dividers)
- [ ] Implement bar chart renderer
- [ ] Implement text alignment/padding utilities
- [ ] Add color support via chalk (with fallback)

### Phase 2: Data Aggregation

**File:** `src/reporter/aggregator.ts`

```typescript
interface AggregatedResults {
  leaderboard: Array<{
    rank: number;
    modelId: string;
    modelName: string;
    avgScore: number;
    totalRuns: number;
  }>;
  byCategory: Record<string, {
    avgScore: number;
    topModel: string;
  }>;
  byDifficulty: Record<string, {
    avgScore: number;
    challengeCount: number;
  }>;
  stats: {
    totalModels: number;
    totalRuns: number;
    totalChallenges: number;
    avgScore: number;
    duration: number;
  };
}
```

**Tasks:**
- [x] Create aggregation functions for leaderboard
- [x] Create aggregation functions for category breakdown
- [x] Create aggregation functions for difficulty breakdown
- [x] Calculate overall stats

### Phase 3: Integration

**File:** `src/cli.ts` (integrated into CLI instead of runner)

**Tasks:**
- [x] Import ASCII reporter
- [x] Call `generateAsciiSummary()` after benchmark completes
- [x] Print to stdout
- [x] Add CLI flag `--no-ascii` to disable

### Phase 4: Polish

**Tasks:**
- [x] Add unit tests for ASCII renderer (17 tests)
- [x] Handle edge cases (single model, no results, very long names)
- [ ] Add `--ascii-style` CLI option (box/minimal/fancy) - deferred
- [ ] Responsive width detection - deferred
- [x] Add medal emojis for top 3 (🥇🥈🥉)

## File Changes

| File | Change |
|------|--------|
| `src/reporter/ascii.ts` | New file - ASCII infographic generator |
| `src/reporter/aggregator.ts` | New file - Results aggregation utilities |
| `src/reporter/index.ts` | Export new modules |
| `src/runner/index.ts` | Call ASCII reporter at end |
| `src/cli.ts` | Add `--no-ascii` and `--ascii-style` flags |
| `src/reporter/ascii.test.ts` | New file - Unit tests |

## Technical Considerations

### Terminal Width
- Default to 80 columns for compatibility
- Auto-detect with `process.stdout.columns`
- Gracefully degrade for narrow terminals

### Color Support
- Use chalk for ANSI colors
- Auto-detect color support
- Provide `--no-color` fallback

### Unicode Box Drawing
- Use Unicode box-drawing characters: `═ ║ ╔ ╗ ╚ ╝ ╠ ╣ ╦ ╩ ╬`
- Fallback to ASCII: `= | + + + + + + + + +`

### Bar Charts
- Full block: `█` (U+2588)
- Light shade: `░` (U+2591)
- Fallback: `#` and `.`

## Success Criteria

- [x] ASCII summary prints automatically after benchmark
- [x] Leaderboard shows all models ranked by score
- [x] Bar charts are proportional and readable
- [x] Works in 80-column terminal
- [x] Colors enhance but aren't required
- [x] Can be copy/pasted as plain text
- [x] Tests cover edge cases (17 tests added)

## Future Enhancements

- Sparklines for score trends across runs
- Heat map for model×category matrix
- Export to image via `terminal-to-svg`
- Interactive mode with arrow key navigation
