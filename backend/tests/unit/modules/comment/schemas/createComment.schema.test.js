const createCommentSchema = require('../../../../../src/modules/comment/schemas/createComment.schema');

describe('createCommentSchema', () => {
  it('accepts a valid payload and trims the content', () => {
    const result = createCommentSchema.safeParse({ content: '  hello  ' });

    expect(result.success).toBe(true);
    expect(result.data).toEqual({ content: 'hello' });
  });

  test.each([
    ['missing content', {}],
    ['empty content', { content: '' }],
    ['content too long', { content: 'a'.repeat(2001) }],
    ['wrong content type', { content: 123 }],
  ])('rejects %s', (_label, payload) => {
    const result = createCommentSchema.safeParse(payload);

    expect(result.success).toBe(false);
    expect(result.error.issues[0].path.join('.')).toBe('content');
  });

  test.failing(
    'BUG: rejects whitespace-only content as empty (createComment.schema.js:4-8)',
    () => {
      const result = createCommentSchema.safeParse({ content: ' ' });

      expect(result.success).toBe(false);
    }
  );
});
