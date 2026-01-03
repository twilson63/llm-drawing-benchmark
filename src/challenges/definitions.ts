import type { Challenge } from '../types/index.js';

export const challenges: Challenge[] = [
  // Geometric
  {
    id: 'geo-esy-01',
    category: 'geo',
    difficulty: 'esy',
    multiplier: 1.0,
    prompt: 'Draw a blue square'
  },
  {
    id: 'geo-med-01',
    category: 'geo',
    difficulty: 'med',
    multiplier: 1.5,
    prompt: 'Draw 3 circles in a row, colored red, yellow, green'
  },
  {
    id: 'geo-hrd-01',
    category: 'geo',
    difficulty: 'hrd',
    multiplier: 2.0,
    prompt: 'Draw a symmetric pattern using 4 triangles arranged around a center point'
  },
  
  // Objects
  {
    id: 'obj-esy-01',
    category: 'obj',
    difficulty: 'esy',
    multiplier: 1.0,
    prompt: 'Draw a simple house with a door and two windows'
  },
  {
    id: 'obj-med-01',
    category: 'obj',
    difficulty: 'med',
    multiplier: 1.5,
    prompt: 'Draw a tree with a brown trunk and green leaves'
  },
  {
    id: 'obj-hrd-01',
    category: 'obj',
    difficulty: 'hrd',
    multiplier: 2.0,
    prompt: 'Draw a bicycle with two wheels, frame, handlebars, and seat'
  },
  
  // Diagrams
  {
    id: 'dia-esy-01',
    category: 'dia',
    difficulty: 'esy',
    multiplier: 1.0,
    prompt: 'Draw two boxes connected by an arrow'
  },
  {
    id: 'dia-med-01',
    category: 'dia',
    difficulty: 'med',
    multiplier: 1.5,
    prompt: 'Draw a flowchart: Start → Process → Decision (yes/no branches) → End'
  },
  {
    id: 'dia-hrd-01',
    category: 'dia',
    difficulty: 'hrd',
    multiplier: 2.0,
    prompt: 'Draw a simple database schema with 3 tables: Users, Posts, and Comments, showing relationships between them'
  },
  
  // Charts
  {
    id: 'cht-esy-01',
    category: 'cht',
    difficulty: 'esy',
    multiplier: 1.0,
    prompt: 'Draw a simple bar chart with 3 bars of different heights labeled A, B, C'
  },
  {
    id: 'cht-med-01',
    category: 'cht',
    difficulty: 'med',
    multiplier: 1.5,
    prompt: 'Draw a pie chart divided into 4 sections with different colors, showing percentages: 40%, 30%, 20%, 10%'
  },
  {
    id: 'cht-hrd-01',
    category: 'cht',
    difficulty: 'hrd',
    multiplier: 2.0,
    prompt: 'Draw a line chart showing an upward trend with 5 data points, include X and Y axis labels'
  },
  
  // Architecture
  {
    id: 'arc-esy-01',
    category: 'arc',
    difficulty: 'esy',
    multiplier: 1.0,
    prompt: 'Draw a client-server architecture diagram with a Client box connected to a Server box'
  },
  {
    id: 'arc-med-01',
    category: 'arc',
    difficulty: 'med',
    multiplier: 1.5,
    prompt: 'Draw a 3-tier architecture: Presentation Layer → Business Logic Layer → Data Layer'
  },
  {
    id: 'arc-hrd-01',
    category: 'arc',
    difficulty: 'hrd',
    multiplier: 2.0,
    prompt: 'Draw a microservices architecture with: API Gateway, 3 Services (User, Order, Payment), and a Database for each service'
  },
  
  // Infographics
  {
    id: 'inf-esy-01',
    category: 'inf',
    difficulty: 'esy',
    multiplier: 1.0,
    prompt: 'Create a simple infographic showing 3 steps to make coffee: 1. Boil water, 2. Add coffee, 3. Enjoy'
  },
  {
    id: 'inf-med-01',
    category: 'inf',
    difficulty: 'med',
    multiplier: 1.5,
    prompt: 'Create an infographic for a blog post about "5 Tips for Productivity" with icons and short text for each tip'
  },
  {
    id: 'inf-hrd-01',
    category: 'inf',
    difficulty: 'hrd',
    multiplier: 2.0,
    prompt: 'Create a comparison infographic showing Pros and Cons of Remote Work with icons and bullet points on each side'
  },
  
  // Abstract
  {
    id: 'abs-esy-01',
    category: 'abs',
    difficulty: 'esy',
    multiplier: 1.0,
    prompt: "Represent the concept of 'speed' or 'fast'"
  },
  {
    id: 'abs-med-01',
    category: 'abs',
    difficulty: 'med',
    multiplier: 1.5,
    prompt: "Visualize the concept of 'balance' or 'equilibrium'"
  },
  {
    id: 'abs-hrd-01',
    category: 'abs',
    difficulty: 'hrd',
    multiplier: 2.0,
    prompt: "Illustrate the concept of 'recursion' or 'infinite loop'"
  },
  
  // Instructional
  {
    id: 'ins-esy-01',
    category: 'ins',
    difficulty: 'esy',
    multiplier: 1.0,
    prompt: "Draw a left-pointing arrow with the label 'Back'"
  },
  {
    id: 'ins-med-01',
    category: 'ins',
    difficulty: 'med',
    multiplier: 1.5,
    prompt: 'Draw a 3-step timeline labeled Step 1, Step 2, Step 3 with arrows connecting them'
  },
  {
    id: 'ins-hrd-01',
    category: 'ins',
    difficulty: 'hrd',
    multiplier: 2.0,
    prompt: 'Draw a simple map showing a path from point A to point B with 2 turns and landmarks'
  }
];

export const categoryNames: Record<string, string> = {
  geo: 'Geometric',
  obj: 'Objects',
  dia: 'Diagrams',
  cht: 'Charts',
  arc: 'Architecture',
  inf: 'Infographics',
  abs: 'Abstract',
  ins: 'Instructional'
};

export const difficultyNames: Record<string, string> = {
  esy: 'Easy',
  med: 'Medium',
  hrd: 'Hard'
};

export function getChallengesByCategory(category: string): Challenge[] {
  return challenges.filter(c => c.category === category);
}

export function getChallengesByDifficulty(difficulty: string): Challenge[] {
  return challenges.filter(c => c.difficulty === difficulty);
}

export function getChallengeById(id: string): Challenge | undefined {
  return challenges.find(c => c.id === id);
}
