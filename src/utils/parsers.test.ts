import { describe, it, expect } from 'vitest';
import { 
  parseElements, 
  parseJudgeResponse, 
  calculateWeightedScore, 
  avg, 
  calculateConsistency 
} from './parsers.js';

describe('parseElements', () => {
  it('should parse plain JSON array', () => {
    const input = '[{"type":"rectangle","x":100,"y":100,"width":50,"height":50}]';
    const result = parseElements(input);
    expect(result).toHaveLength(1);
    expect(result[0].type).toBe('rectangle');
  });

  it('should parse JSON with markdown code blocks', () => {
    const input = '```json\n[{"type":"circle","cx":200,"cy":200,"radius":50}]\n```';
    const result = parseElements(input);
    expect(result).toHaveLength(1);
    expect(result[0].type).toBe('circle');
  });

  it('should parse JSON with markdown code blocks without language', () => {
    const input = '```\n[{"type":"line","x1":0,"y1":0,"x2":100,"y2":100}]\n```';
    const result = parseElements(input);
    expect(result).toHaveLength(1);
    expect(result[0].type).toBe('line');
  });

  it('should extract JSON array from text with surrounding content', () => {
    const input = 'Here is the drawing:\n[{"type":"text","x":100,"y":100,"text":"Hello"}]\nHope this helps!';
    const result = parseElements(input);
    expect(result).toHaveLength(1);
    expect(result[0].type).toBe('text');
  });

  it('should parse multiple elements', () => {
    const input = '[{"type":"rectangle","x":0,"y":0,"width":10,"height":10},{"type":"circle","cx":50,"cy":50,"radius":25}]';
    const result = parseElements(input);
    expect(result).toHaveLength(2);
  });

  it('should throw error for non-array JSON', () => {
    const input = '{"type":"rectangle"}';
    expect(() => parseElements(input)).toThrow('Response is not an array');
  });

  it('should throw error for invalid JSON', () => {
    const input = 'not valid json at all';
    expect(() => parseElements(input)).toThrow('Failed to parse drawing elements');
  });
});

describe('parseJudgeResponse', () => {
  it('should parse valid judge response', () => {
    const input = '{"accuracy":8,"completeness":9,"clarity":7,"efficiency":8,"creativity":6}';
    const result = parseJudgeResponse(input);
    expect(result.accuracy).toBe(8);
    expect(result.completeness).toBe(9);
    expect(result.clarity).toBe(7);
    expect(result.efficiency).toBe(8);
    expect(result.creativity).toBe(6);
  });

  it('should parse response with markdown code blocks', () => {
    const input = '```json\n{"accuracy":10,"completeness":10,"clarity":10,"efficiency":10,"creativity":10}\n```';
    const result = parseJudgeResponse(input);
    expect(result.accuracy).toBe(10);
  });

  it('should extract JSON from surrounding text', () => {
    const input = 'Here are my scores:\n{"accuracy":7,"completeness":8,"clarity":6,"efficiency":9,"creativity":5}\nThank you!';
    const result = parseJudgeResponse(input);
    expect(result.accuracy).toBe(7);
  });

  it('should clamp scores above 10 to 10', () => {
    const input = '{"accuracy":15,"completeness":12,"clarity":10,"efficiency":10,"creativity":10}';
    const result = parseJudgeResponse(input);
    expect(result.accuracy).toBe(10);
    expect(result.completeness).toBe(10);
  });

  it('should clamp scores below 0 to 0', () => {
    const input = '{"accuracy":-5,"completeness":0,"clarity":5,"efficiency":5,"creativity":5}';
    const result = parseJudgeResponse(input);
    expect(result.accuracy).toBe(0);
  });

  it('should use default value 5 for missing fields', () => {
    const input = '{"accuracy":8}';
    const result = parseJudgeResponse(input);
    expect(result.accuracy).toBe(8);
    expect(result.completeness).toBe(5);
    expect(result.clarity).toBe(5);
    expect(result.efficiency).toBe(5);
    expect(result.creativity).toBe(5);
  });

  it('should return neutral scores for invalid JSON', () => {
    const input = 'invalid json';
    const result = parseJudgeResponse(input);
    expect(result.accuracy).toBe(5);
    expect(result.completeness).toBe(5);
    expect(result.clarity).toBe(5);
    expect(result.efficiency).toBe(5);
    expect(result.creativity).toBe(5);
  });
});

describe('calculateWeightedScore', () => {
  it('should calculate correct weighted score with default multiplier', () => {
    const scores = {
      accuracy: 10,
      completeness: 10,
      clarity: 10,
      efficiency: 10,
      creativity: 10,
    };
    const result = calculateWeightedScore(scores);
    expect(result).toBe(10); // All 10s = 10
  });

  it('should apply weights correctly', () => {
    const scores = {
      accuracy: 10,      // 30% = 3
      completeness: 0,   // 25% = 0
      clarity: 0,        // 20% = 0
      efficiency: 0,     // 10% = 0
      creativity: 0,     // 15% = 0
    };
    const result = calculateWeightedScore(scores);
    expect(result).toBe(3);
  });

  it('should apply difficulty multiplier', () => {
    const scores = {
      accuracy: 10,
      completeness: 10,
      clarity: 10,
      efficiency: 10,
      creativity: 10,
    };
    expect(calculateWeightedScore(scores, 1.0)).toBe(10);
    expect(calculateWeightedScore(scores, 1.5)).toBe(15);
    expect(calculateWeightedScore(scores, 2.0)).toBe(20);
  });
});

describe('avg', () => {
  it('should calculate average of numbers', () => {
    expect(avg([1, 2, 3, 4, 5])).toBe(3);
    expect(avg([10, 20])).toBe(15);
    expect(avg([5])).toBe(5);
  });

  it('should return 0 for empty array', () => {
    expect(avg([])).toBe(0);
  });
});

describe('calculateConsistency', () => {
  it('should return 1 for identical scores', () => {
    const result = calculateConsistency([8, 8, 8, 8, 8]);
    expect(result).toBe(1);
  });

  it('should return lower value for varied scores', () => {
    const result = calculateConsistency([2, 5, 8]);
    expect(result).toBeLessThan(1);
    expect(result).toBeGreaterThan(0);
  });

  it('should return 0 for empty array', () => {
    expect(calculateConsistency([])).toBe(0);
  });

  it('should return 0 when mean is 0', () => {
    expect(calculateConsistency([0, 0, 0])).toBe(0);
  });
});
