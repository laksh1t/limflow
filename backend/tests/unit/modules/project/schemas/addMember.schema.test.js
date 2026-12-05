const addMemberSchema = require('../../../../../src/modules/project/schemas/addMember.schema');
const ProjectRole = require('../../../../../src/enums/ProjectRole');

describe('addMemberSchema', () => {
  it('accepts a valid payload, trims userId and defaults the role', () => {
    const result = addMemberSchema.safeParse({ userId: ' user-1 ' });

    expect(result.success).toBe(true);
    expect(result.data).toEqual({
      userId: 'user-1',
      role: ProjectRole.TEAM_MEMBER,
    });
  });

  test.each(Object.values(ProjectRole))('accepts role %s', (role) => {
    const result = addMemberSchema.safeParse({ userId: 'user-1', role });

    expect(result.success).toBe(true);
    expect(result.data.role).toBe(role);
  });

  it('strips unknown keys', () => {
    const result = addMemberSchema.safeParse({
      userId: 'user-1',
      role: ProjectRole.TEAM_LEAD,
      extra: 'stripped',
    });

    expect(result.success).toBe(true);
    expect(result.data).toEqual({
      userId: 'user-1',
      role: ProjectRole.TEAM_LEAD,
    });
  });

  test.each([
    ['missing userId', { role: ProjectRole.TEAM_MEMBER }],
    ['empty userId', { userId: '' }],
    ['wrong userId type', { userId: 123 }],
    ['invalid role', { userId: 'user-1', role: 'OWNER' }],
  ])('rejects %s', (_label, payload) => {
    const result = addMemberSchema.safeParse(payload);

    expect(result.success).toBe(false);
  });

  test.failing(
    'BUG: rejects whitespace-only userId as empty (addMember.schema.js:5-8)',
    () => {
      const result = addMemberSchema.safeParse({ userId: ' ' });

      expect(result.success).toBe(false);
    }
  );
});
