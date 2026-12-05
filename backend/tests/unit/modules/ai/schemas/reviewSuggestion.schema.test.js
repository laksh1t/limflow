const reviewSuggestionSchema = require('../../../../../src/modules/ai/schemas/reviewSuggestion.schema');
const AISuggestionStatus = require('../../../../../src/enums/AISuggestionStatus');

describe('reviewSuggestionSchema', () => {
  test.each([AISuggestionStatus.APPROVED, AISuggestionStatus.REJECTED])(
    'accepts status %s',
    (status) => {
      const result = reviewSuggestionSchema.safeParse({ status });

      expect(result.success).toBe(true);
      expect(result.data.status).toBe(status);
    }
  );

  test.each([
    ['missing status', {}],
    ['PENDING status', { status: AISuggestionStatus.PENDING }],
    ['APPLIED status', { status: AISuggestionStatus.APPLIED }],
    ['invalid status', { status: 'NOPE' }],
    ['wrong status type', { status: 123 }],
  ])('rejects %s', (_label, payload) => {
    const result = reviewSuggestionSchema.safeParse(payload);

    expect(result.success).toBe(false);
    expect(result.error.issues[0].path.join('.')).toBe('status');
  });
});
