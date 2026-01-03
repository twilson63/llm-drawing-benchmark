import { describe, it, expect } from 'vitest';
import {
  challenges,
  getChallengeById,
  getChallengesByCategory,
  getChallengesByDifficulty,
  categoryNames,
  difficultyNames,
} from './definitions.js';

describe('challenges', () => {
  it('should have 24 challenges (8 categories x 3 difficulties)', () => {
    expect(challenges).toHaveLength(24);
  });

  it('should have 8 categories with 3 challenges each', () => {
    const categories = ['geo', 'obj', 'dia', 'cht', 'arc', 'inf', 'abs', 'ins'];
    for (const cat of categories) {
      const catChallenges = getChallengesByCategory(cat);
      expect(catChallenges).toHaveLength(3);
    }
  });

  it('should have 3 difficulty levels with 8 challenges each', () => {
    const difficulties = ['esy', 'med', 'hrd'];
    for (const diff of difficulties) {
      const diffChallenges = getChallengesByDifficulty(diff);
      expect(diffChallenges).toHaveLength(8);
    }
  });

  it('should have correct multipliers for each difficulty', () => {
    for (const challenge of challenges) {
      if (challenge.difficulty === 'esy') {
        expect(challenge.multiplier).toBe(1.0);
      } else if (challenge.difficulty === 'med') {
        expect(challenge.multiplier).toBe(1.5);
      } else if (challenge.difficulty === 'hrd') {
        expect(challenge.multiplier).toBe(2.0);
      }
    }
  });

  it('should have unique IDs for all challenges', () => {
    const ids = challenges.map(c => c.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(ids.length);
  });

  it('should have non-empty prompts for all challenges', () => {
    for (const challenge of challenges) {
      expect(challenge.prompt).toBeTruthy();
      expect(challenge.prompt.length).toBeGreaterThan(5);
    }
  });
});

describe('getChallengeById', () => {
  it('should return challenge when ID exists', () => {
    const challenge = getChallengeById('geo-esy-01');
    expect(challenge).toBeDefined();
    expect(challenge?.id).toBe('geo-esy-01');
    expect(challenge?.prompt).toBe('Draw a blue square');
  });

  it('should return chart challenge', () => {
    const challenge = getChallengeById('cht-med-01');
    expect(challenge).toBeDefined();
    expect(challenge?.category).toBe('cht');
    expect(challenge?.prompt).toContain('pie chart');
  });

  it('should return architecture challenge', () => {
    const challenge = getChallengeById('arc-hrd-01');
    expect(challenge).toBeDefined();
    expect(challenge?.category).toBe('arc');
    expect(challenge?.prompt).toContain('microservices');
  });

  it('should return undefined for non-existent ID', () => {
    const challenge = getChallengeById('non-existent');
    expect(challenge).toBeUndefined();
  });
});

describe('getChallengesByCategory', () => {
  it('should return all geometric challenges', () => {
    const geoChallenges = getChallengesByCategory('geo');
    expect(geoChallenges).toHaveLength(3);
    expect(geoChallenges.every(c => c.category === 'geo')).toBe(true);
  });

  it('should return all chart challenges', () => {
    const chartChallenges = getChallengesByCategory('cht');
    expect(chartChallenges).toHaveLength(3);
    expect(chartChallenges.every(c => c.category === 'cht')).toBe(true);
  });

  it('should return all architecture challenges', () => {
    const arcChallenges = getChallengesByCategory('arc');
    expect(arcChallenges).toHaveLength(3);
    expect(arcChallenges.every(c => c.category === 'arc')).toBe(true);
  });

  it('should return empty array for invalid category', () => {
    const invalid = getChallengesByCategory('invalid');
    expect(invalid).toHaveLength(0);
  });
});

describe('getChallengesByDifficulty', () => {
  it('should return all easy challenges', () => {
    const easyChallenges = getChallengesByDifficulty('esy');
    expect(easyChallenges).toHaveLength(8);
    expect(easyChallenges.every(c => c.difficulty === 'esy')).toBe(true);
  });

  it('should return empty array for invalid difficulty', () => {
    const invalid = getChallengesByDifficulty('invalid');
    expect(invalid).toHaveLength(0);
  });
});

describe('categoryNames', () => {
  it('should have human-readable names for all categories', () => {
    expect(categoryNames.geo).toBe('Geometric');
    expect(categoryNames.obj).toBe('Objects');
    expect(categoryNames.dia).toBe('Diagrams');
    expect(categoryNames.cht).toBe('Charts');
    expect(categoryNames.arc).toBe('Architecture');
    expect(categoryNames.inf).toBe('Infographics');
    expect(categoryNames.abs).toBe('Abstract');
    expect(categoryNames.ins).toBe('Instructional');
  });
});

describe('difficultyNames', () => {
  it('should have human-readable names for all difficulties', () => {
    expect(difficultyNames.esy).toBe('Easy');
    expect(difficultyNames.med).toBe('Medium');
    expect(difficultyNames.hrd).toBe('Hard');
  });
});
