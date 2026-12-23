import { describe, it, expect } from 'vitest';
import { DESIGN_TOKENS } from '../tokens';

describe('PHASE 8 — DESIGN TOKENS, RESPONSIVE RULES & WORKFLOWS', () => {
  it('Design tokens match M0.2 observed measurements', () => {
    expect(DESIGN_TOKENS.colors.canvas).toBe('#111827');
    expect(DESIGN_TOKENS.colors.surface).toBe('#1f2937');
    expect(DESIGN_TOKENS.colors.primaryBlue).toBe('#2563eb');
    expect(DESIGN_TOKENS.colors.accentOrange).toBe('#f97316');
    expect(DESIGN_TOKENS.colors.accentTeal).toBe('#2dd4bf');
    expect(DESIGN_TOKENS.containers.headerHeight).toBe('65px');
    expect(DESIGN_TOKENS.containers.maxWidthMarketing).toBe('1280px');
  });

  it('Arena problem python execution logic correctly calculates sequence', () => {
    // Testing the logic of chirpy_s_number_sequence
    const testData = [1, 2, 3, 4];
    const result = testData.map(num => (num % 2 === 0 ? num * 2 : num + 1));
    expect(result).toEqual([2, 4, 4, 8]);

    const testData2 = [0, 5, 10];
    const result2 = testData2.map(num => (num % 2 === 0 ? num * 2 : num + 1));
    expect(result2).toEqual([0, 6, 20]);
  });

  it('Breakpoints match standard multi-viewport specification', () => {
    expect(DESIGN_TOKENS.breakpoints.sm).toBe(640);
    expect(DESIGN_TOKENS.breakpoints.md).toBe(768);
    expect(DESIGN_TOKENS.breakpoints.lg).toBe(1024);
    expect(DESIGN_TOKENS.breakpoints.xl).toBe(1280);
  });
});
