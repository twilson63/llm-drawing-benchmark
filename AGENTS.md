# AGENTS.md - LLM Drawing Benchmark

This file provides guidance for AI coding agents working in this repository.

## Project Overview

A CLI benchmark tool that tests LLM drawing capabilities by having models generate JSON drawing elements, submitting them to a whiteboard API, and scoring results with judge models.

**Tech Stack:** TypeScript, Node.js (ES modules), Vercel AI SDK, Commander.js, Vitest

## Build & Development Commands

```bash
# Install dependencies
npm install

# Development (run without building)
npm run dev -- <command>

# Build TypeScript to dist/
npm run build

# Production run
npm start -- <command>
```

## Testing Commands

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run a single test file
npx vitest run src/utils/parsers.test.ts

# Run tests matching a pattern
npx vitest run -t "parseElements"

# Run tests with coverage
npm run test:coverage
```

## Project Structure

```
src/
├── cli.ts              # CLI entry point (Commander.js)
├── types/index.ts      # All TypeScript interfaces
├── config/             # Configuration loading & defaults
├── models/providers.ts # LLM provider integrations (OpenAI, Anthropic, etc.)
├── challenges/         # Challenge definitions (24 challenges, 8 categories)
├── whiteboard/         # Whiteboard API client
├── judge/              # Judging system with prompts
├── runner/             # Benchmark orchestration & execution
├── reporter/           # Markdown, JSON, and ASCII report generators
└── utils/              # Parsers, progress bars, helpers
```

## Code Style Guidelines

### Imports
- Use `.js` extension for local imports (required for ES modules)
- Group imports: external packages first, then local modules
- Use `type` imports for type-only imports

```typescript
// Good
import { generateText } from 'ai';
import type { ConfigFile, ModelConfig } from '../types/index.js';
import { createModelProvider } from '../models/index.js';

// Bad - missing .js extension
import { something } from '../utils/parsers';
```

### TypeScript
- Strict mode enabled - no implicit any
- Define interfaces in `src/types/index.ts` for shared types
- Use union types for constrained values (e.g., `'esy' | 'med' | 'hrd'`)
- Prefer `interface` over `type` for object shapes

### Naming Conventions
- **Files:** kebab-case (`whiteboard-client.ts`) or simple names (`index.ts`)
- **Interfaces:** PascalCase (`ModelConfig`, `BenchmarkResults`)
- **Functions:** camelCase (`generateDrawing`, `parseElements`)
- **Constants:** camelCase or UPPER_SNAKE_CASE for true constants
- **Model IDs:** kebab-case with provider prefix (`or-gpt5`, `ollama-deepseek-v3`)

### Error Handling
- Throw descriptive `Error` objects with context
- Use try/catch for async operations that may fail
- Log errors with `console.error()` before re-throwing when appropriate

```typescript
if (!modelConfig) {
  throw new Error(`Model not found: ${modelId}`);
}
```

### Functions
- Use `async/await` for asynchronous code
- Prefer explicit return types for exported functions
- Use optional chaining (`?.`) and nullish coalescing (`??`)

### Testing (Vitest)
- Test files: `*.test.ts` alongside source files
- Use `describe` blocks to group related tests
- Test names should describe behavior: `it('should parse JSON with markdown')`

```typescript
import { describe, it, expect } from 'vitest';
import { parseElements } from './parsers.js';

describe('parseElements', () => {
  it('should parse plain JSON array', () => {
    const result = parseElements('[{"type":"rectangle"}]');
    expect(result).toHaveLength(1);
  });
});
```

### Classes
- Use classes for stateful components (e.g., `WhiteboardClient`)
- Prefer composition over inheritance
- Private members with `private` keyword

## Adding New Providers

1. Add provider type to `ModelConfig.provider` union in `src/types/index.ts`
2. Add API key to `ConfigFile.apiKeys` interface
3. Add default models to `src/config/schema.ts`
4. Implement provider in `src/models/providers.ts` using `createOpenAICompatible`
5. Add display names to `src/reporter/aggregator.ts`
6. Update test counts in `src/config/config.test.ts`

## Environment Variables

```bash
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
GOOGLE_API_KEY=...
OPENROUTER_API_KEY=sk-or-...
OLLAMA_API_KEY=...           # For Ollama Cloud
OPENCODE_API_KEY=sk-...      # For OpenCode Zen
```

## Common CLI Usage

```bash
# List available models and challenges
npm run dev -- list

# Run benchmark with specific models
npm run dev -- run -m or-gpt5 or-claude-opus -c arc-hrd-01 -r 1 -j or-gpt5 -v

# Run all hard challenges
npm run dev -- run -m zen-big-pickle --difficulties hrd -r 1 -j or-gpt5
```
