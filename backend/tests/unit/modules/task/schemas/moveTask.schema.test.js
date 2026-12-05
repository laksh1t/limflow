const moveTaskSchema = require('../../../../../src/modules/task/schemas/moveTask.schema');

describe('moveTaskSchema', () => {
  it('accepts a valid payload and trims columnId', () => {
    const result = moveTaskSchema.safeParse({ columnId: '  column-1  ', position: 0 });

    expect(result.success).toBe(true);
    expect(result.data).toEqual({ columnId: 'column-1', position: 0 });
  });

  test.each([0, 1, 10])('accepts position %i', (position) => {
    const result = moveTaskSchema.safeParse({ columnId: 'column-1', position });

    expect(result.success).toBe(true);
    expect(result.data.position).toBe(position);
  });

  test.each([
    ['missing columnId', { position: 0 }, 'columnId'],
    ['empty columnId', { columnId: '', position: 0 }, 'columnId'],
    ['missing position', { columnId: 'column-1' }, 'position'],
    ['negative position', { columnId: 'column-1', position: -1 }, 'position'],
    ['non-integer position', { columnId: 'column-1', position: 1.5 }, 'position'],
    ['string position', { columnId: 'column-1', position: '1' }, 'position'],
    ['wrong columnId type', { columnId: 123, position: 0 }, 'columnId'],
  ])('rejects %s', (_label, payload, expectedPath) => {
    const result = moveTaskSchema.safeParse(payload);

    expect(result.success).toBe(false);
    expect(
      result.error.issues.some((issue) => issue.path.join('.') === expectedPath)
    ).toBe(true);
  });

  test.failing(
    'BUG: rejects a whitespace-only columnId as empty (moveTask.schema.js:4-7)',
    () => {
      const result = moveTaskSchema.safeParse({ columnId: ' ', position: 0 });

      expect(result.success).toBe(false);
    }
  );
});
