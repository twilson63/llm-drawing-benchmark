# LLM Drawing Benchmark

A CLI benchmark tool that tests LLM drawing capabilities by having models generate JSON drawing elements, submitting them to a whiteboard API, and scoring results with judge models.

## Features

- Test multiple LLM providers (OpenAI, Anthropic, Google, OpenRouter, Ollama, OpenCode Zen)
- 24 drawing challenges across 8 categories
- Configurable difficulty levels (easy, medium, hard)
- Automated judging with customizable judge models
- Markdown, JSON, and ASCII report generation

## Installation

```bash
npm install
```

## Configuration

Create a `.env` file with your API keys:

```bash
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
GOOGLE_API_KEY=...
OPENROUTER_API_KEY=sk-or-...
OLLAMA_API_KEY=...           # For Ollama Cloud
OPENCODE_API_KEY=sk-...      # For OpenCode Zen
```

Optionally, create an `llm-draw-bench.json` config file (see `sample.llm-draw-bench.json` for reference).

## Usage

### Development

```bash
# Run without building
npm run dev -- <command>
```

### Production

```bash
# Build TypeScript
npm run build

# Run compiled version
npm start -- <command>
```

### Commands

```bash
# List available models and challenges
npm run dev -- list

# Run benchmark with specific models
npm run dev -- run -m or-gpt5 or-claude-opus -c arc-hrd-01 -r 1 -j or-gpt5 -v

# Run all hard challenges
npm run dev -- run -m zen-big-pickle --difficulties hrd -r 1 -j or-gpt5
```

### Options

| Flag | Description |
|------|-------------|
| `-m, --models` | Model IDs to benchmark |
| `-c, --challenges` | Specific challenge IDs to run |
| `--difficulties` | Filter by difficulty (esy, med, hrd) |
| `-r, --runs` | Number of runs per challenge |
| `-j, --judge` | Judge model ID for scoring |
| `-v, --verbose` | Enable verbose output |

## Testing

```bash
# Run all tests
npm test

# Watch mode
npm run test:watch

# With coverage
npm run test:coverage
```

## Project Structure

```
src/
├── cli.ts              # CLI entry point (Commander.js)
├── types/index.ts      # TypeScript interfaces
├── config/             # Configuration loading
├── models/providers.ts # LLM provider integrations
├── challenges/         # Challenge definitions
├── whiteboard/         # Whiteboard API client
├── judge/              # Judging system
├── runner/             # Benchmark orchestration
├── reporter/           # Report generators
└── utils/              # Parsers and helpers
```

## License

ISC
