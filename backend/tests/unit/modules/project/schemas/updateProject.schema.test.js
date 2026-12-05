const updateProjectSchema = require('../../../../../src/modules/project/schemas/updateProject.schema');
const ProjectType = require('../../../../../src/enums/ProjectType');

describe('updateProjectSchema', () => {
  it('accepts an empty payload', () => {
    const result = updateProjectSchema.safeParse({});

    expect(result.success).toBe(true);
    expect(result.data).toEqual({});
  });

  it('accepts a valid payload and trims fields', () => {
    const result = updateProjectSchema.safeParse({
      name: '  Updated  ',
      description: '  Updated description  ',
      projectType: ProjectType.HACKATHON,
    });

    expect(result.success).toBe(true);
    expect(result.data).toEqual({
      name: 'Updated',
      description: 'Updated description',
      projectType: ProjectType.HACKATHON,
    });
  });

  test.each([
    ['name too short', { name: 'P' }, 'name'],
    ['name too long', { name: 'a'.repeat(101) }, 'name'],
    ['description too long', { description: 'a'.repeat(501) }, 'description'],
    ['invalid projectType', { projectType: 'NOPE' }, 'projectType'],
    ['wrong name type', { name: 123 }, 'name'],
    ['wrong description type', { description: 123 }, 'description'],
  ])('rejects %s', (_label, payload, expectedPath) => {
    const result = updateProjectSchema.safeParse(payload);

    expect(result.success).toBe(false);
    expect(
      result.error.issues.some((issue) => issue.path.join('.') === expectedPath)
    ).toBe(true);
  });

  test.failing(
    'BUG: rejects a whitespace-only name as empty (updateProject.schema.js:5-10)',
    () => {
      const result = updateProjectSchema.safeParse({ name: '  ' });

      expect(result.success).toBe(false);
    }
  );
});
