import { describe, it, expect } from 'vitest';

describe('Project Scaffolding', () => {
  it('should have a working test environment', () => {
    expect(true).toBe(true);
  });

  it('should be able to import from src', async () => {
    // Basic check that we can import typescript files
    const index = await import('../src/index.js');
    expect(index).toBeDefined();
  });
});
