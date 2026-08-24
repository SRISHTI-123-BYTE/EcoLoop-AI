import { describe, expect, it } from 'vitest';
import { classifyResource } from './resourceAnalysis';

describe('Module 3 resource classification', () => {
  it('recognizes cardboard from listing text and recommends reuse', () => {
    const result = classifyResource({ title: 'Clean cardboard boxes', description: 'Dry packaging ready for a second use.', category: 'Paper', condition: 'good' });
    expect(result.material).toBe('Cardboard');
    expect(result.recommendedAction).toBe('Reuse');
    expect(result.confidence).toBeGreaterThanOrEqual(0.85);
  });

  it('flags unknown listings for manual classification', () => {
    const result = classifyResource({ title: 'Mixed material', description: 'Unidentified items.', category: 'Other', condition: 'damaged' });
    expect(result.confidence).toBeLessThan(0.6);
  });
});