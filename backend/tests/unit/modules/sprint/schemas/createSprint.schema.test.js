const createSprintSchema = require('../../../../../src/modules/sprint/schemas/createSprint.schema');

describe('createSprintSchema', () => {
  it('accepts a valid payload and trims fields', () => {
    const result = createSprintSchema.safeParse({
      name: '  Sprint 1  ',
      goal: '  Ship it  ',
      startDate: '2025-01-01T00:00:00.000Z',
      endDate: '2025-01-15T00:00:00.000Z',
    });

    expect(result.success).toBe(true);
    expect(result.data).toEqual({
      name: 'Sprint 1',
      goal: 'Ship it',
      startDate: '2025-01-01T00:00:00.000Z',
      endDate: '2025-01-15T00:00:00.000Z',
    });
  });

  it('accepts a payload with only the required name', () => {
    const result = createSprintSchema.safeParse({ name: 'Sprint 1' });

    expect(result.success).toBe(true);
    expect(result.data).toEqual({ name: 'Sprint 1' });
  });

  it('accepts null goal and dates', () => {
    const result = createSprintSchema.safeParse({
      name: 'Sprint 1',
      goal: null,
      startDate: null,
      endDate: null,
    });

    expect(result.success).toBe(true);
  });

  test.each([
    ['missing name', {}, 'name'],
    ['empty name', { name: '' }, 'name'],
    ['name too long', { name: 'a'.repeat(101) }, 'name'],
    ['goal too long', { name: 'Sprint', goal: 'a'.repeat(501) }, 'goal'],
    ['invalid startDate', { name: 'Sprint', startDate: 'not-a-date' }, 'startDate'],
    ['invalid endDate', { name: 'Sprint', endDate: 'not-a-date' }, 'endDate'],
    [
      'equal start and end dates',
      {
        name: 'Sprint',
        startDate: '2025-01-01T00:00:00.000Z',
        endDate: '2025-01-01T00:00:00.000Z',
      },
      'endDate',
    ],
    [
      'start date after end date',
      {
        name: 'Sprint',
        startDate: '2025-01-02T00:00:00.000Z',
        endDate: '2025-01-01T00:00:00.000Z',
      },
      'endDate',
    ],
    ['wrong name type', { name: 123 }, 'name'],
    ['wrong goal type', { name: 'Sprint', goal: 123 }, 'goal'],
  ])('rejects %s', (_label, payload, expectedPath) => {
    const result = createSprintSchema.safeParse(payload);

    expect(result.success).toBe(false);
    expect(
      result.error.issues.some((issue) => issue.path.join('.') === expectedPath)
    ).toBe(true);
  });

  test.failing(
    'BUG: rejects a whitespace-only name as empty (createSprint.schema.js:4-8)',
    () => {
      const result = createSprintSchema.safeParse({ name: ' ' });

      expect(result.success).toBe(false);
    }
  );
});
