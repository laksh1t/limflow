const createProjectSchema = require('../../../../../src/modules/project/schemas/createProject.schema');
const ProjectType = require('../../../../../src/enums/ProjectType');
const WorkflowType = require('../../../../../src/enums/WorkflowType');

describe('createProjectSchema', () => {
  it('accepts a valid payload and trims fields', () => {
    const result = createProjectSchema.safeParse({
      name: '  Project  ',
      description: '  A project  ',
      projectType: ProjectType.COLLEGE,
      workflowType: WorkflowType.SCRUM,
    });

    expect(result.success).toBe(true);
    expect(result.data).toEqual({
      name: 'Project',
      description: 'A project',
      projectType: ProjectType.COLLEGE,
      workflowType: WorkflowType.SCRUM,
    });
  });

  it('accepts every project and workflow type', () => {
    for (const projectType of Object.values(ProjectType)) {
      for (const workflowType of Object.values(WorkflowType)) {
        const result = createProjectSchema.safeParse({
          name: 'Project',
          projectType,
          workflowType,
        });

        expect(result.success).toBe(true);
      }
    }
  });

  it('strips unknown keys', () => {
    const result = createProjectSchema.safeParse({
      name: 'Project',
      projectType: ProjectType.OTHER,
      workflowType: WorkflowType.KANBAN,
      extra: 'stripped',
    });

    expect(result.success).toBe(true);
    expect(result.data).toEqual({
      name: 'Project',
      projectType: ProjectType.OTHER,
      workflowType: WorkflowType.KANBAN,
    });
  });

  test.each([
    ['missing name', { projectType: ProjectType.COLLEGE, workflowType: WorkflowType.SCRUM }, 'name'],
    ['name too short', { name: 'P', projectType: ProjectType.COLLEGE, workflowType: WorkflowType.SCRUM }, 'name'],
    ['name too long', { name: 'a'.repeat(101), projectType: ProjectType.COLLEGE, workflowType: WorkflowType.SCRUM }, 'name'],
    ['description too long', { name: 'Project', description: 'a'.repeat(501), projectType: ProjectType.COLLEGE, workflowType: WorkflowType.SCRUM }, 'description'],
    ['missing projectType', { name: 'Project', workflowType: WorkflowType.SCRUM }, 'projectType'],
    ['invalid projectType', { name: 'Project', projectType: 'NOPE', workflowType: WorkflowType.SCRUM }, 'projectType'],
    ['missing workflowType', { name: 'Project', projectType: ProjectType.COLLEGE }, 'workflowType'],
    ['invalid workflowType', { name: 'Project', projectType: ProjectType.COLLEGE, workflowType: 'NOPE' }, 'workflowType'],
    ['wrong name type', { name: 123, projectType: ProjectType.COLLEGE, workflowType: WorkflowType.SCRUM }, 'name'],
    ['wrong description type', { name: 'Project', description: 123, projectType: ProjectType.COLLEGE, workflowType: WorkflowType.SCRUM }, 'description'],
  ])('rejects %s', (_label, payload, expectedPath) => {
    const result = createProjectSchema.safeParse(payload);

    expect(result.success).toBe(false);
    expect(
      result.error.issues.some((issue) => issue.path.join('.') === expectedPath)
    ).toBe(true);
  });

  test.failing(
    'BUG: rejects a whitespace-only name as empty (createProject.schema.js:6-10)',
    () => {
      const result = createProjectSchema.safeParse({
        name: '  ',
        projectType: ProjectType.COLLEGE,
        workflowType: WorkflowType.SCRUM,
      });

      expect(result.success).toBe(false);
    }
  );
});
