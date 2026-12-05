const generateSuggestionSchema = require('../../../../../src/modules/ai/schemas/generateSuggestion.schema');
const AISuggestionType = require('../../../../../src/enums/AISuggestionType');
const ProjectType = require('../../../../../src/enums/ProjectType');

describe('generateSuggestionSchema', () => {
  test.each(Object.values(AISuggestionType))('accepts type %s', (type) => {
    const result = generateSuggestionSchema.safeParse({ type });

    expect(result.success).toBe(true);
    expect(result.data.type).toBe(type);
  });

  it('accepts optional promptInput and brief', () => {
    const result = generateSuggestionSchema.safeParse({
      type: AISuggestionType.REQUIREMENTS,
      promptInput: '  Additional input  ',
      brief: {
        problem: 'A sufficiently long problem statement',
        context: ProjectType.COLLEGE,
        timeAndTeam: '2 weeks',
        mustHaves: 'Auth',
      },
    });

    expect(result.success).toBe(true);
    expect(result.data.type).toBe(AISuggestionType.REQUIREMENTS);
  });

  test.each([
    ['missing type', {}, 'type'],
    ['invalid type', { type: 'NOPE' }, 'type'],
    ['wrong type type', { type: 123 }, 'type'],
    ['promptInput too long', { type: AISuggestionType.SCOPE, promptInput: 'a'.repeat(1001) }, 'promptInput'],
    ['wrong promptInput type', { type: AISuggestionType.SCOPE, promptInput: 123 }, 'promptInput'],
    ['invalid brief', { type: AISuggestionType.SCOPE, brief: { problem: 'short' } }, 'brief.problem'],
    ['wrong brief type', { type: AISuggestionType.SCOPE, brief: 'not-an-object' }, 'brief'],
  ])('rejects %s', (_label, payload, expectedPath) => {
    const result = generateSuggestionSchema.safeParse(payload);

    expect(result.success).toBe(false);
    expect(
      result.error.issues.some((issue) => issue.path.join('.') === expectedPath)
    ).toBe(true);
  });
});
