const briefSchema = require('../../../../../src/modules/ai/schemas/brief.schema');
const ProjectType = require('../../../../../src/enums/ProjectType');

describe('briefSchema', () => {
  it('accepts a valid full payload and trims fields', () => {
    const result = briefSchema.safeParse({
      problem: '  A sufficiently long problem statement  ',
      context: ProjectType.COLLEGE,
      timeAndTeam: '  2 weeks, 3 people  ',
      mustHaves: '  Authentication and task management  ',
      niceToHaves: '  Dark mode  ',
      platform: '  Web  ',
    });

    expect(result.success).toBe(true);
    expect(result.data).toEqual({
      problem: 'A sufficiently long problem statement',
      context: ProjectType.COLLEGE,
      timeAndTeam: '2 weeks, 3 people',
      mustHaves: 'Authentication and task management',
      niceToHaves: 'Dark mode',
      platform: 'Web',
    });
  });

  it('accepts a payload with only required fields', () => {
    const result = briefSchema.safeParse({
      problem: 'A sufficiently long problem statement',
      context: ProjectType.HACKATHON,
      timeAndTeam: '2 weeks',
      mustHaves: 'Auth',
    });

    expect(result.success).toBe(true);
  });

  test.each(Object.values(ProjectType))('accepts context %s', (context) => {
    const result = briefSchema.safeParse({
      problem: 'A sufficiently long problem statement',
      context,
      timeAndTeam: '2 weeks',
      mustHaves: 'Auth',
    });

    expect(result.success).toBe(true);
  });

  test.each([
    ['missing problem', { context: ProjectType.COLLEGE, timeAndTeam: '2 weeks', mustHaves: 'Auth' }, 'problem'],
    ['problem too short', { problem: 'short', context: ProjectType.COLLEGE, timeAndTeam: '2 weeks', mustHaves: 'Auth' }, 'problem'],
    ['problem too long', { problem: 'a'.repeat(1001), context: ProjectType.COLLEGE, timeAndTeam: '2 weeks', mustHaves: 'Auth' }, 'problem'],
    ['missing context', { problem: 'A sufficiently long problem statement', timeAndTeam: '2 weeks', mustHaves: 'Auth' }, 'context'],
    ['invalid context', { problem: 'A sufficiently long problem statement', context: 'NOPE', timeAndTeam: '2 weeks', mustHaves: 'Auth' }, 'context'],
    ['missing timeAndTeam', { problem: 'A sufficiently long problem statement', context: ProjectType.COLLEGE, mustHaves: 'Auth' }, 'timeAndTeam'],
    ['timeAndTeam too short', { problem: 'A sufficiently long problem statement', context: ProjectType.COLLEGE, timeAndTeam: 'x', mustHaves: 'Auth' }, 'timeAndTeam'],
    ['timeAndTeam too long', { problem: 'A sufficiently long problem statement', context: ProjectType.COLLEGE, timeAndTeam: 'a'.repeat(301), mustHaves: 'Auth' }, 'timeAndTeam'],
    ['missing mustHaves', { problem: 'A sufficiently long problem statement', context: ProjectType.COLLEGE, timeAndTeam: '2 weeks' }, 'mustHaves'],
    ['mustHaves too short', { problem: 'A sufficiently long problem statement', context: ProjectType.COLLEGE, timeAndTeam: '2 weeks', mustHaves: 'x' }, 'mustHaves'],
    ['mustHaves too long', { problem: 'A sufficiently long problem statement', context: ProjectType.COLLEGE, timeAndTeam: '2 weeks', mustHaves: 'a'.repeat(1001) }, 'mustHaves'],
    ['niceToHaves too long', { problem: 'A sufficiently long problem statement', context: ProjectType.COLLEGE, timeAndTeam: '2 weeks', mustHaves: 'Auth', niceToHaves: 'a'.repeat(1001) }, 'niceToHaves'],
    ['platform too long', { problem: 'A sufficiently long problem statement', context: ProjectType.COLLEGE, timeAndTeam: '2 weeks', mustHaves: 'Auth', platform: 'a'.repeat(501) }, 'platform'],
    ['wrong problem type', { problem: 123, context: ProjectType.COLLEGE, timeAndTeam: '2 weeks', mustHaves: 'Auth' }, 'problem'],
    ['wrong niceToHaves type', { problem: 'A sufficiently long problem statement', context: ProjectType.COLLEGE, timeAndTeam: '2 weeks', mustHaves: 'Auth', niceToHaves: 123 }, 'niceToHaves'],
  ])('rejects %s', (_label, payload, expectedPath) => {
    const result = briefSchema.safeParse(payload);

    expect(result.success).toBe(false);
    expect(
      result.error.issues.some((issue) => issue.path.join('.') === expectedPath)
    ).toBe(true);
  });
});
