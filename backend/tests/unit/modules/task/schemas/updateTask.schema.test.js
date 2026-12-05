const updateTaskSchema = require('../../../../../src/modules/task/schemas/updateTask.schema');
const TaskPriority = require('../../../../../src/enums/TaskPriority');

describe('updateTaskSchema', () => {
  it('accepts an empty payload', () => {
    const result = updateTaskSchema.safeParse({});

    expect(result.success).toBe(true);
    expect(result.data).toEqual({});
  });

  it('accepts a valid payload and trims fields', () => {
    const result = updateTaskSchema.safeParse({
      title: '  Updated  ',
      description: '  Updated description  ',
      priority: TaskPriority.CRITICAL,
      assigneeId: ' user-1 ',
      sprintId: ' sprint-1 ',
    });

    expect(result.success).toBe(true);
    expect(result.data).toEqual({
      title: 'Updated',
      description: 'Updated description',
      priority: TaskPriority.CRITICAL,
      assigneeId: 'user-1',
      sprintId: 'sprint-1',
    });
  });

  it('accepts null description, assigneeId and sprintId', () => {
    const result = updateTaskSchema.safeParse({
      description: null,
      assigneeId: null,
      sprintId: null,
    });

    expect(result.success).toBe(true);
  });

  test.each([
    ['empty title', { title: '' }, 'title'],
    ['title too long', { title: 'a'.repeat(201) }, 'title'],
    ['description too long', { description: 'a'.repeat(2001) }, 'description'],
    ['invalid priority', { priority: 'URGENT' }, 'priority'],
    ['wrong title type', { title: 123 }, 'title'],
    ['wrong description type', { description: 123 }, 'description'],
    ['wrong assigneeId type', { assigneeId: 123 }, 'assigneeId'],
    ['wrong sprintId type', { sprintId: 123 }, 'sprintId'],
  ])('rejects %s', (_label, payload, expectedPath) => {
    const result = updateTaskSchema.safeParse(payload);

    expect(result.success).toBe(false);
    expect(
      result.error.issues.some((issue) => issue.path.join('.') === expectedPath)
    ).toBe(true);
  });

  test.failing(
    'BUG: rejects a whitespace-only title as empty (updateTask.schema.js:5-9)',
    () => {
      const result = updateTaskSchema.safeParse({ title: ' ' });

      expect(result.success).toBe(false);
    }
  );
});
