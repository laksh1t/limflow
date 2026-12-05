const createTaskSchema = require('../../../../../src/modules/task/schemas/createTask.schema');
const TaskPriority = require('../../../../../src/enums/TaskPriority');

describe('createTaskSchema', () => {
  it('accepts a valid payload, trims the title and defaults priority', () => {
    const result = createTaskSchema.safeParse({ title: '  Task  ' });

    expect(result.success).toBe(true);
    expect(result.data).toEqual({
      title: 'Task',
      priority: TaskPriority.MEDIUM,
    });
  });

  it('accepts all optional fields and trims ids', () => {
    const result = createTaskSchema.safeParse({
      title: 'Task',
      description: '  Description  ',
      priority: TaskPriority.HIGH,
      assigneeId: ' user-1 ',
      sprintId: ' sprint-1 ',
    });

    expect(result.success).toBe(true);
    expect(result.data).toEqual({
      title: 'Task',
      description: 'Description',
      priority: TaskPriority.HIGH,
      assigneeId: 'user-1',
      sprintId: 'sprint-1',
    });
  });

  test.each(Object.values(TaskPriority))('accepts priority %s', (priority) => {
    const result = createTaskSchema.safeParse({ title: 'Task', priority });

    expect(result.success).toBe(true);
    expect(result.data.priority).toBe(priority);
  });

  it('accepts null description, assigneeId and sprintId', () => {
    const result = createTaskSchema.safeParse({
      title: 'Task',
      description: null,
      assigneeId: null,
      sprintId: null,
    });

    expect(result.success).toBe(true);
  });

  test.each([
    ['missing title', {}, 'title'],
    ['empty title', { title: '' }, 'title'],
    ['title too long', { title: 'a'.repeat(201) }, 'title'],
    ['description too long', { title: 'Task', description: 'a'.repeat(2001) }, 'description'],
    ['invalid priority', { title: 'Task', priority: 'URGENT' }, 'priority'],
    ['wrong title type', { title: 123 }, 'title'],
    ['wrong description type', { title: 'Task', description: 123 }, 'description'],
    ['wrong assigneeId type', { title: 'Task', assigneeId: 123 }, 'assigneeId'],
    ['wrong sprintId type', { title: 'Task', sprintId: 123 }, 'sprintId'],
  ])('rejects %s', (_label, payload, expectedPath) => {
    const result = createTaskSchema.safeParse(payload);

    expect(result.success).toBe(false);
    expect(
      result.error.issues.some((issue) => issue.path.join('.') === expectedPath)
    ).toBe(true);
  });

  test.failing(
    'BUG: rejects a whitespace-only title as empty (createTask.schema.js:5-9)',
    () => {
      const result = createTaskSchema.safeParse({ title: ' ' });

      expect(result.success).toBe(false);
    }
  );
});
