// Model configuration
export interface ModelConfig {
  id: string;           // e.g., "gpt4o", "claude-sonnet"
  provider: 'openai' | 'anthropic' | 'google' | 'openrouter' | 'ollama' | 'opencode';
  model: string;        // actual model name e.g., "gpt-4o"
  enabled: boolean;
}

// Challenge definition
export interface Challenge {
  id: string;           // e.g., "geo-esy-01"
  category: 'geo' | 'obj' | 'dia' | 'abs' | 'ins' | 'cht' | 'arc' | 'inf';
  difficulty: 'esy' | 'med' | 'hrd';
  multiplier: number;   // 1.0, 1.5, or 2.0
  prompt: string;
}

// Whiteboard element types
export interface BaseElement {
  type: string;
  color?: string;
  strokeWidth?: number;
}

export interface RectangleElement extends BaseElement {
  type: 'rectangle';
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface CircleElement extends BaseElement {
  type: 'circle';
  cx: number;
  cy: number;
  radius: number;
}

export interface LineElement extends BaseElement {
  type: 'line';
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface ArrowElement extends BaseElement {
  type: 'arrow';
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  arrowStyle?: 'single' | 'double';
}

export interface PenElement extends BaseElement {
  type: 'pen';
  points: Array<{ x: number; y: number }>;
}

export interface TextElement extends BaseElement {
  type: 'text';
  x: number;
  y: number;
  text: string;
  fontSize?: number;
}

export interface NoteElement extends BaseElement {
  type: 'note';
  x: number;
  y: number;
  width?: number;
  height?: number;
  text: string;
  backgroundColor?: string;
}

export type WhiteboardElement = 
  | RectangleElement 
  | CircleElement 
  | LineElement 
  | ArrowElement 
  | PenElement 
  | TextElement 
  | NoteElement;

// Scoring
export interface JudgeScores {
  accuracy: number;
  completeness: number;
  clarity: number;
  efficiency: number;
  creativity: number;
}

export interface RunResult {
  run: number;
  sessionId: string;
  url: string;
  elements: WhiteboardElement[];
  scores: Record<string, JudgeScores>;
  aggregatedScore: number;
  weightedScore: number;
}

export interface ChallengeResult {
  challengeId: string;
  prompt: string;
  difficulty: string;
  multiplier: number;
  runs: RunResult[];
  bestRun: number;
  averageScore: number;
}

export interface ModelResult {
  modelId: string;
  challenges: Record<string, ChallengeResult>;
  totalScore: number;
  consistency: number;
}

export interface BenchmarkResults {
  benchmark: {
    version: string;
    date: string;
    challenges: number;
    runsPerChallenge: number;
  };
  leaderboard: Array<{
    rank: number;
    model: string;
    totalScore: number;
    consistency: number;
  }>;
  results: Record<string, ModelResult>;
}

// CLI options
export interface BenchmarkOptions {
  models: string[];
  challenges?: string[];
  categories?: string[];
  difficulties?: string[];
  runs: number;
  judges: string[];
  output: string;
  verbose: boolean;
}

// Config file structure
export interface ConfigFile {
  apiKeys: {
    openai?: string;
    anthropic?: string;
    google?: string;
    openrouter?: string;
    ollama?: string;
    opencode?: string;
  };
  whiteboard: {
    baseUrl: string;
  };
  defaults: {
    runs: number;
    judges: string[];
    output: string;
  };
  models: ModelConfig[];
}
