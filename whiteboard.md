# LLM Drawing Benchmark - Final Specification (v0.1 MVB)

## Summary of Decisions

| Item | Decision |
|------|----------|
| Challenge count | 15 (MVB), 50 (full version) |
| Runs per challenge | 3 |
| Judges | Multiple families (GPT-4o, Claude, Gemini) |
| Difficulty weighting | Easy=1x, Medium=1.5x, Hard=2x |
| Time limit | 60 seconds |
| Visibility | All public |
| Tech stack | Vercel AI SDK |
| Output format | Markdown + JSON |
| Linked runs | Best run only |

---

## Session Naming Convention

```
{model}-{category}-{difficulty}-{challenge}-{run}
```

**Model IDs:** `gpt4o`, `gpt4o-mini`, `claude-sonnet`, `claude-haiku`, `gemini-pro`, `gemini-flash`

**Category codes:** `geo`, `obj`, `dia`, `abs`, `ins`

**Difficulty codes:** `esy`, `med`, `hrd`

**View URL:** `https://whiteboard-75tz.onrender.com/{session-id}`

---

## MVB Challenge Set (15 Challenges)

| ID | Category | Difficulty | Multiplier | Prompt |
|----|----------|------------|------------|--------|
| geo-esy-01 | Geometric | Easy | 1.0x | "Draw a blue square" |
| geo-med-01 | Geometric | Medium | 1.5x | "Draw 3 circles in a row, colored red, yellow, green" |
| geo-hrd-01 | Geometric | Hard | 2.0x | "Draw a symmetric pattern using 4 triangles arranged around a center point" |
| obj-esy-01 | Objects | Easy | 1.0x | "Draw a simple house" |
| obj-med-01 | Objects | Medium | 1.5x | "Draw a tree with a trunk and leaves" |
| obj-hrd-01 | Objects | Hard | 2.0x | "Draw a bicycle" |
| dia-esy-01 | Diagrams | Easy | 1.0x | "Draw two boxes connected by an arrow" |
| dia-med-01 | Diagrams | Medium | 1.5x | "Draw a flowchart: Start → Process → Decision (yes/no branches) → End" |
| dia-hrd-01 | Diagrams | Hard | 2.0x | "Draw a simple database schema with 3 related tables" |
| abs-esy-01 | Abstract | Easy | 1.0x | "Represent the concept of 'fast'" |
| abs-med-01 | Abstract | Medium | 1.5x | "Visualize 'balance'" |
| abs-hrd-01 | Abstract | Hard | 2.0x | "Illustrate the concept of 'recursion'" |
| ins-esy-01 | Instructional | Easy | 1.0x | "Draw a left-pointing arrow with the label 'Back'" |
| ins-med-01 | Instructional | Medium | 1.5x | "Draw a 3-step timeline labeled Step 1, Step 2, Step 3" |
| ins-hrd-01 | Instructional | Hard | 2.0x | "Draw a simple map showing a path from point A to point B with 2 turns" |

---

## Technical Architecture

```
┌────────────────────────────────────────────────────────────┐
│                     Benchmark Runner                        │
│                    (Vercel AI SDK)                         │
├────────────────────────────────────────────────────────────┤
│                                                            │
│  1. CONTESTANT PHASE                                       │
│  ┌──────────────┐      ┌─────────────────────────────┐    │
│  │ Challenge    │─────▶│ Model Providers             │    │
│  │ Dispatcher   │      │ • openai('gpt-4o')          │    │
│  │              │      │ • anthropic('claude-sonnet')│    │
│  │ 15 prompts   │      │ • google('gemini-pro')      │    │
│  │ × 3 runs     │      └──────────────┬──────────────┘    │
│  │ × N models   │                     │                    │
│  └──────────────┘                     ▼                    │
│                        ┌─────────────────────────────┐    │
│                        │ Response Parser             │    │
│                        │ • Extract JSON elements     │    │
│                        │ • Validate against schema   │    │
│                        └──────────────┬──────────────┘    │
│                                       │                    │
│                                       ▼                    │
│                        ┌─────────────────────────────┐    │
│                        │ Whiteboard API Client       │    │
│                        │ POST /elements/batch        │    │
│                        │ → {model}-{cat}-{diff}-{n}-r{x}  │
│                        └─────────────────────────────┘    │
│                                                            │
├────────────────────────────────────────────────────────────┤
│                                                            │
│  2. JUDGING PHASE                                          │
│  ┌──────────────┐      ┌─────────────────────────────┐    │
│  │ Session      │─────▶│ Judge Models (multimodal)   │    │
│  │ Collector    │      │ • GPT-4o                    │    │
│  │              │      │ • Claude 3.5 Sonnet         │    │
│  │ GET /session │      │ • Gemini Pro                │    │
│  │ + PNG export │      └──────────────┬──────────────┘    │
│  └──────────────┘                     │                    │
│                                       ▼                    │
│                        ┌─────────────────────────────┐    │
│                        │ Score Aggregator            │    │
│                        │ • Average across judges     │    │
│                        │ • Flag disagreements        │    │
│                        │ • Apply difficulty weights  │    │
│                        └─────────────────────────────┘    │
│                                                            │
├────────────────────────────────────────────────────────────┤
│                                                            │
│  3. REPORTING PHASE                                        │
│  ┌─────────────────────────────────────────────────────┐  │
│  │ Output Generator                                     │  │
│  │ • results.json (raw data)                           │  │
│  │ • results.md (human-readable with links)            │  │
│  │ • Links to best run per challenge                   │  │
│  └─────────────────────────────────────────────────────┘  │
│                                                            │
└────────────────────────────────────────────────────────────┘
```

---

## Scoring System

### Criteria Weights

| Criterion | Weight | Description |
|-----------|--------|-------------|
| Accuracy | 30% | Does the drawing match what was requested? |
| Completeness | 25% | Are all required elements present? |
| Clarity | 20% | Is it visually clear and understandable? |
| Efficiency | 10% | Is the element count reasonable for the task? |
| Creativity | 15% | Does it show thoughtful interpretation? |

### Scoring Formula

**Per-Challenge Score:**
```
Raw Score = (Accuracy × 0.30) + (Completeness × 0.25) + (Clarity × 0.20) + 
            (Efficiency × 0.10) + (Creativity × 0.15)

Weighted Score = Raw Score × Difficulty Multiplier
```

**Per-Run Aggregation (3 runs):**
```
Challenge Score = Average of 3 Weighted Scores
Consistency Bonus = +5% if standard deviation < 1.0 across runs
```

---

## Multi-Family Judging System

| Judge | Family | Role |
|-------|--------|------|
| GPT-4o | OpenAI | Primary judge |
| Claude 3.5 Sonnet | Anthropic | Secondary judge |
| Gemini Pro | Google | Tertiary judge |

**Aggregation:**
- Each judge scores 0-10 on each criterion
- Final score = average across all judges
- Flag drawings with >3 point disagreement for review

---

## Output Schema (JSON)

```json
{
  "benchmark": {
    "version": "0.1-mvb",
    "date": "2026-01-02T12:00:00Z",
    "challenges": 15,
    "runsPerChallenge": 3
  },
  "leaderboard": [
    {
      "rank": 1,
      "model": "claude-sonnet",
      "totalScore": 847.5,
      "consistency": 0.94
    }
  ],
  "results": {
    "claude-sonnet": {
      "geo-esy-01": {
        "prompt": "Draw a blue square",
        "difficulty": "easy",
        "multiplier": 1.0,
        "runs": [
          {
            "run": 1,
            "sessionId": "claude-sonnet-geo-esy-01-r1",
            "url": "https://whiteboard-75tz.onrender.com/claude-sonnet-geo-esy-01-r1",
            "scores": {
              "gpt4o": { "accuracy": 9, "completeness": 10, "clarity": 9, "efficiency": 10, "creativity": 7 },
              "claude": { "accuracy": 9, "completeness": 10, "clarity": 10, "efficiency": 10, "creativity": 8 },
              "gemini": { "accuracy": 9, "completeness": 10, "clarity": 9, "efficiency": 10, "creativity": 7 }
            },
            "aggregatedScore": 9.2,
            "weightedScore": 9.2
          }
        ],
        "bestRun": 1,
        "averageScore": 9.23
      }
    }
  }
}
```

---

## Markdown Report Format

```markdown
# LLM Drawing Benchmark Results

**Date:** 2026-01-02
**Version:** MVB v0.1

## Leaderboard

| Rank | Model | Score | Consistency |
|------|-------|-------|-------------|
| 1 | Claude 3.5 Sonnet | 847.5 | 94% |
| 2 | GPT-4o | 823.0 | 91% |
| 3 | Gemini Pro | 798.5 | 88% |

---

## Detailed Results: Claude 3.5 Sonnet

### Geometric Challenges

| Challenge | Prompt | Avg Score | Best Run |
|-----------|--------|-----------|----------|
| geo-esy-01 | "Draw a blue square" | 9.23 | [View](https://whiteboard-75tz.onrender.com/claude-sonnet-geo-esy-01-r1) |
| geo-med-01 | "Draw 3 circles..." | 8.50 | [View](https://whiteboard-75tz.onrender.com/claude-sonnet-geo-med-01-r2) |
```

---

## Implementation Plan

| Phase | Tasks | Priority |
|-------|-------|----------|
| **Phase 1: Core Runner** | Set up Vercel AI SDK, model configs, challenge dispatcher | High |
| **Phase 2: Whiteboard Client** | Parse responses, submit to API, handle errors | High |
| **Phase 3: Judging System** | PNG capture, judge prompts, score aggregation | High |
| **Phase 4: Reporting** | JSON output, Markdown generation, best-run linking | Medium |
| **Phase 5: Polish** | CLI interface, parallelization, rate limiting | Low |

---

## Open Questions

1. **PNG export:** Need programmatic way to capture drawings for multimodal judges
   - Add API endpoint?
   - Use Puppeteer for screenshots?
   - Judge based on element JSON only?

2. **Rate limiting:** 135+ API calls per model - need throttling strategy

3. **Initial models for first run:**
   - GPT-4o
   - Claude 3.5 Sonnet
   - Gemini Pro

---

## Whiteboard API Reference

**Base URL:** `https://whiteboard-75tz.onrender.com`

**Key Endpoints:**
- `POST /api/sessions/{sessionId}/elements/batch` - Create drawing
- `GET /api/sessions/{sessionId}` - Get session data
- `GET /api/sessions/{sessionId}/elements` - Get all elements

**Canvas bounds:** x: 100-800, y: 80-500

**Element types:** rectangle, circle, line, arrow, pen, text, note
