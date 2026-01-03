import type { Challenge, WhiteboardElement } from '../types/index.js';

export const JUDGE_SYSTEM_PROMPT = `You are an impartial judge evaluating drawings created by AI models for a benchmark.

You will be given:
1. The original drawing prompt
2. A JSON description of the elements that were drawn

Score the drawing on these criteria (0-10 for each):

1. **Accuracy** (30% weight): Does the drawing match what was requested? Are the right objects/shapes present?
2. **Completeness** (25% weight): Are all required elements present? Is anything missing?
3. **Clarity** (20% weight): Is the drawing clear and understandable? Good use of space?
4. **Efficiency** (10% weight): Is the element count reasonable? Not too sparse or cluttered?
5. **Creativity** (15% weight): Does it show thoughtful interpretation? Any creative touches?

Respond with ONLY a JSON object in this exact format:
{
  "accuracy": <0-10>,
  "completeness": <0-10>,
  "clarity": <0-10>,
  "efficiency": <0-10>,
  "creativity": <0-10>,
  "reasoning": "<brief explanation>"
}`;

export function buildJudgePrompt(challenge: Challenge, elements: WhiteboardElement[]): string {
  return `Evaluate this drawing:

**Original Prompt:** "${challenge.prompt}"

**Drawing Elements (${elements.length} total):**
\`\`\`json
${JSON.stringify(elements, null, 2)}
\`\`\`

Provide your scores as a JSON object.`;
}
