import { describe, expect, it } from 'vitest';
import { summarizeTaskRatings } from '../services/internsOSDashboardMetrics';

describe('Interns OS dashboard metrics', () => {
  it('shows no rating average when the signed-in intern has no rated tasks', () => {
    expect(summarizeTaskRatings([])).toEqual({ total: 0, average: null });
  });

  it('ignores invalid ratings and averages only finite account task ratings', () => {
    expect(summarizeTaskRatings([
      { score: 8 },
      { score: 6 },
      { score: Number.NaN },
      { score: Number.POSITIVE_INFINITY },
      { score: undefined }
    ])).toEqual({ total: 2, average: 7 });
  });
});
