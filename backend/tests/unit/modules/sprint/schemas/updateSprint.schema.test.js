const updateSprintSchema = require('../../../../../src/modules/sprint/schemas/updateSprint.schema');

describe('updateSprintSchema', () => {
  it('accepts an empty payload', () => {
    const result = updateSprintSchema.safeParse({});

    expect(result.success).toBe(true);
    expect(result.data).toEqual({});
  });

  it('accepts a valid payload and trims fields', () => {
    const result = updateSprintSchema.safeParse({
      name: '  Updated  ',
      goal: '  Updated goal  ',
      startDate: '2025-01-01T00:00:00.000Z',
      endDate: '2025-01-15T00:00:00.000Z',
    });

    expect(result.success).toBe(true);
    expect(result.data).toEqual({
      name: 'Updated',
      goal: 'Updated goal',
      startDate: '2025-01-01T00:00:00.000Z',
      endDate: '2025-01-15T00:00:00.000Z',
    });
  });

  it('accepts null goal and dates', () => {
    const result = updateSprintSchema.safeParse({
      goal: null,
      startDate: null,
      endDate: null,
    });

    expect(result.success).toBe(true);
  });

  test.each([
    ['empty name', { name: '' }, 'name'],
    ['name too long', { name: 'a'.repeat(101) }, 'name'],
    ['goal too long', { goal: 'a'.repeat(501) }, 'goal'],
    ['invalid startDate', { startDate: 'not-a-date' }, 'startDate'],
    ['invalid endDate', { endDate: 'not-a-date' }, 'endDate'],
    [
      'equal start and end dates',
      {
        startDate: '2025-01-01T00:00:00.000Z',
        endDate: '2025-01-01T00:00:00.000Z',
      },
      'endDate',
    ],
    [
      'start date after end date',
      {
        startDate: '2025-01-02T00:00:00.000Z',
        endDate: '2025-01-01T00:00:00.000Z',
      },
      'endDate',
    ],
    ['wrong name type', { name: 123 }, 'name'],
    ['wrong goal type', { goal: 123 }, 'goal'],
  ])('rejects %s', (_label, payload, expectedPath) => {
    const result = updateSprintSchema.safeParse(payload);

    expect(result.success).toBe(false);
    expect(
      result.error.issues.some((issue) => issue.path.join('.') === expectedPath)
    ).toBe(true);
  });

  test.failing(
    'BUG: rejects a whitespace-only name as empty (updateSprint.schema.js:4-9)',
    () => {
      const result = updateSprintSchema.safeParse({ name: ' ' });

      expect(result.success).toBe(false);
    }
  );
});
