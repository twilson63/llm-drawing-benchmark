import type { WhiteboardElement, JudgeScores } from '../types/index.js';

/**
 * Parse drawing elements from LLM response text
 */
export function parseElements(text: string): WhiteboardElement[] {
  let jsonStr = text.trim();
  
  // Remove markdown code blocks if present
  if (jsonStr.startsWith('```')) {
    jsonStr = jsonStr.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
  }
  
  // Find JSON array in the text
  const arrayMatch = jsonStr.match(/\[[\s\S]*\]/);
  if (arrayMatch) {
    jsonStr = arrayMatch[0];
  }
  
  try {
    const elements = JSON.parse(jsonStr);
    if (!Array.isArray(elements)) {
      throw new Error('Response is not an array');
    }
    return elements as WhiteboardElement[];
  } catch (error) {
    throw new Error(`Failed to parse drawing elements: ${error}`);
  }
}

/**
 * Parse judge scores from LLM response text
 */
export function parseJudgeResponse(text: string): JudgeScores {
  let jsonStr = text.trim();
  
  // Remove markdown code blocks if present
  if (jsonStr.startsWith('```')) {
    jsonStr = jsonStr.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
  }
  
  // Find JSON object in the text
  const objectMatch = jsonStr.match(/\{[\s\S]*\}/);
  if (objectMatch) {
    jsonStr = objectMatch[0];
  }
  
  try {
    const response = JSON.parse(jsonStr);
    
    // Validate and clamp scores to 0-10
    const clamp = (n: number) => Math.max(0, Math.min(10, n));
    
    return {
      accuracy: clamp(response.accuracy ?? 5),
      completeness: clamp(response.completeness ?? 5),
      clarity: clamp(response.clarity ?? 5),
      efficiency: clamp(response.efficiency ?? 5),
      creativity: clamp(response.creativity ?? 5),
    };
  } catch (error) {
    // Return neutral scores on parse failure
    return {
      accuracy: 5,
      completeness: 5,
      clarity: 5,
      efficiency: 5,
      creativity: 5,
    };
  }
}

/**
 * Calculate weighted score from judge scores
 */
export function calculateWeightedScore(scores: JudgeScores, multiplier: number = 1.0): number {
  const rawScore = 
    scores.accuracy * 0.30 +
    scores.completeness * 0.25 +
    scores.clarity * 0.20 +
    scores.efficiency * 0.10 +
    scores.creativity * 0.15;
  
  return rawScore * multiplier;
}

/**
 * Calculate average of numbers
 */
export function avg(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((sum, v) => sum + v, 0) / values.length;
}

/**
 * Calculate consistency (inverse coefficient of variation)
 */
export function calculateConsistency(scores: number[]): number {
  if (scores.length === 0) return 0;
  const mean = avg(scores);
  if (mean === 0) return 0;
  
  const variance = scores.reduce((sum, s) => sum + Math.pow(s - mean, 2), 0) / scores.length;
  const stdDev = Math.sqrt(variance);
  
  return Math.max(0, 1 - (stdDev / mean));
}
