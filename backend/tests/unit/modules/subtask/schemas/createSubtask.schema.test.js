const createSubtaskSchema = require('../../../../../src/modules/subtask/schemas/createSubtask.schema');

describe('createSubtaskSchema', () => {
  it('accepts a valid payload and trims the title', () => {
    const result = createSubtaskSchema.safeParse({ title: '  Do the thing  ' });

    expect(result.success).toBe(true);
    expect(result.data).toEqual({ title: 'Do the thing' });
  });

  test.each([
    ['missing title', {}],
    ['empty title', { title: '' }],
    ['title too long', { title: 'a'.repeat(201) }],
    ['wrong title type', { title: 123 }],
  ])('rejects %s', (_label, payload) => {
    const result = createSubtaskSchema.safeParse(payload);

    expect(result.success).toBe(false);
    expect(result.error.issues[0].path.join('.')).toBe('title');
  });

  test.failing(
    'BUG: rejects a whitespace-only title as empty (createSubtask.schema.js:4-8)',
    () => {
      const result = createSubtaskSchema.safeParse({ title: ' ' });

      expect(result.success).toBe(false);
    }
  );
});
