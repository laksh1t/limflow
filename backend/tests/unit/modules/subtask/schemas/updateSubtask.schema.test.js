const updateSubtaskSchema = require('../../../../../src/modules/subtask/schemas/updateSubtask.schema');

describe('updateSubtaskSchema', () => {
  it('accepts an empty payload', () => {
    const result = updateSubtaskSchema.safeParse({});

    expect(result.success).toBe(true);
    expect(result.data).toEqual({});
  });

  it('accepts a valid payload and trims the title', () => {
    const result = updateSubtaskSchema.safeParse({
      title: '  Updated  ',
      isCompleted: true,
    });

    expect(result.success).toBe(true);
    expect(result.data).toEqual({ title: 'Updated', isCompleted: true });
  });

  test.each([true, false])('accepts isCompleted=%p', (isCompleted) => {
    const result = updateSubtaskSchema.safeParse({ isCompleted });

    expect(result.success).toBe(true);
    expect(result.data.isCompleted).toBe(isCompleted);
  });

  test.each([
    ['empty title', { title: '' }, 'title'],
    ['title too long', { title: 'a'.repeat(201) }, 'title'],
    ['wrong title type', { title: 123 }, 'title'],
    ['wrong isCompleted type', { isCompleted: 'yes' }, 'isCompleted'],
  ])('rejects %s', (_label, payload, expectedPath) => {
    const result = updateSubtaskSchema.safeParse(payload);

    expect(result.success).toBe(false);
    expect(
      result.error.issues.some((issue) => issue.path.join('.') === expectedPath)
    ).toBe(true);
  });

  test.failing(
    'BUG: rejects a whitespace-only title as empty (updateSubtask.schema.js:4-9)',
    () => {
      const result = updateSubtaskSchema.safeParse({ title: ' ' });

      expect(result.success).toBe(false);
    }
  );
});
