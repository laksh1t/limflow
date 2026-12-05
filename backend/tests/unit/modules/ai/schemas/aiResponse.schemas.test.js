const {
  validateAIResponse,
  applyTaskBreakdownSchema,
  requirementResponseSchema,
  scopeResponseSchema,
  taskBreakdownResponseSchema,
  priorityResponseSchema,
} = require('../../../../../src/modules/ai/schemas/aiResponse.schemas');
const AppError = require('../../../../../src/utils/AppError');
const AISuggestionType = require('../../../../../src/enums/AISuggestionType');
const TaskPriority = require('../../../../../src/enums/TaskPriority');

describe('AI response schemas', () => {
  describe('requirementResponseSchema', () => {
    it('accepts a valid payload', () => {
      const result = requirementResponseSchema.safeParse({
        summary: 'Summary',
        functionalRequirements: ['a'],
        nonFunctionalRequirements: ['b'],
        assumptions: ['c'],
      });

      expect(result.success).toBe(true);
    });

    it('defaults missing arrays to empty arrays', () => {
      const result = requirementResponseSchema.safeParse({ summary: 'Summary' });

      expect(result.success).toBe(true);
      expect(result.data.functionalRequirements).toEqual([]);
      expect(result.data.nonFunctionalRequirements).toEqual([]);
      expect(result.data.assumptions).toEqual([]);
    });

    test.each([
      ['wrong functionalRequirements type', { functionalRequirements: 'nope' }],
      ['wrong nonFunctionalRequirements type', { nonFunctionalRequirements: 'nope' }],
      ['wrong assumptions type', { assumptions: 'nope' }],
      ['wrong summary type', { summary: 123 }],
    ])('rejects %s', (_label, payload) => {
      expect(requirementResponseSchema.safeParse(payload).success).toBe(false);
    });
  });

  describe('scopeResponseSchema', () => {
    it('accepts a valid payload', () => {
      const result = scopeResponseSchema.safeParse({
        summary: 'Summary',
        inScope: ['a'],
        outOfScope: ['b'],
        recommendedMilestones: ['c'],
      });

      expect(result.success).toBe(true);
    });

    it('defaults missing arrays to empty arrays', () => {
      const result = scopeResponseSchema.safeParse({});

      expect(result.success).toBe(true);
      expect(result.data).toEqual({
        summary: '',
        inScope: [],
        outOfScope: [],
        recommendedMilestones: [],
      });
    });

    test.each([
      ['wrong inScope type', { inScope: 'nope' }],
      ['wrong outOfScope type', { outOfScope: 'nope' }],
      ['wrong recommendedMilestones type', { recommendedMilestones: 'nope' }],
    ])('rejects %s', (_label, payload) => {
      expect(scopeResponseSchema.safeParse(payload).success).toBe(false);
    });
  });

  describe('taskBreakdownResponseSchema', () => {
    it('accepts a valid payload and applies task defaults', () => {
      const result = taskBreakdownResponseSchema.safeParse({
        summary: 'Summary',
        tasks: [{ title: 'Task' }],
      });

      expect(result.success).toBe(true);
      expect(result.data.tasks[0]).toEqual({
        title: 'Task',
        description: '',
        priority: TaskPriority.MEDIUM,
      });
    });

    it('defaults missing tasks to an empty array', () => {
      const result = taskBreakdownResponseSchema.safeParse({ summary: 'Summary' });

      expect(result.success).toBe(true);
      expect(result.data.tasks).toEqual([]);
    });

    test.each([
      ['wrong tasks type', { tasks: 'nope' }],
      ['missing task title', { tasks: [{ description: 'x' }] }],
      ['empty task title', { tasks: [{ title: '' }] }],
      ['invalid task priority', { tasks: [{ title: 'Task', priority: 'URGENT' }] }],
      ['wrong description type', { tasks: [{ title: 'Task', description: 123 }] }],
    ])('rejects %s', (_label, payload) => {
      expect(taskBreakdownResponseSchema.safeParse(payload).success).toBe(false);
    });
  });

  describe('priorityResponseSchema', () => {
    it('accepts a valid payload and applies defaults', () => {
      const result = priorityResponseSchema.safeParse({
        recommendations: [
          { taskId: 'task-1', recommendedPriority: TaskPriority.HIGH },
        ],
      });

      expect(result.success).toBe(true);
      expect(result.data.summary).toBe('');
      expect(result.data.recommendations[0]).toEqual({
        taskId: 'task-1',
        recommendedPriority: TaskPriority.HIGH,
        reason: '',
      });
    });

    it('defaults missing recommendations to an empty array', () => {
      const result = priorityResponseSchema.safeParse({});

      expect(result.success).toBe(true);
      expect(result.data.recommendations).toEqual([]);
    });

    test.each([
      ['wrong recommendations type', { recommendations: 'nope' }],
      ['missing taskId', { recommendations: [{ recommendedPriority: TaskPriority.HIGH }] }],
      ['invalid recommendedPriority', { recommendations: [{ taskId: 'task-1', recommendedPriority: 'URGENT' }] }],
      ['wrong reason type', { recommendations: [{ taskId: 'task-1', recommendedPriority: TaskPriority.HIGH, reason: 123 }] }],
    ])('rejects %s', (_label, payload) => {
      expect(priorityResponseSchema.safeParse(payload).success).toBe(false);
    });
  });
});

describe('validateAIResponse', () => {
  test.each([
    [
      AISuggestionType.REQUIREMENTS,
      {
        summary: 'Summary',
        functionalRequirements: ['a'],
        nonFunctionalRequirements: ['b'],
        assumptions: ['c'],
      },
    ],
    [
      AISuggestionType.SCOPE,
      {
        summary: 'Summary',
        inScope: ['a'],
        outOfScope: ['b'],
        recommendedMilestones: ['c'],
      },
    ],
    [
      AISuggestionType.TASK_BREAKDOWN,
      { summary: 'Summary', tasks: [{ title: 'Task' }] },
    ],
    [
      AISuggestionType.PRIORITY,
      {
        summary: 'Summary',
        recommendations: [
          { taskId: 'task-1', recommendedPriority: TaskPriority.HIGH },
        ],
      },
    ],
  ])('returns a JSON string for valid %s output', (type, payload) => {
    const result = validateAIResponse(type, JSON.stringify(payload));

    expect(typeof result).toBe('string');
    expect(JSON.parse(result)).toMatchObject(payload);
  });

  it('accepts an already-parsed object', () => {
    const result = validateAIResponse(AISuggestionType.REQUIREMENTS, {});

    expect(JSON.parse(result)).toEqual({
      summary: '',
      functionalRequirements: [],
      nonFunctionalRequirements: [],
      assumptions: [],
    });
  });

  test.each([
    [AISuggestionType.REQUIREMENTS, ['functionalRequirements', 'nonFunctionalRequirements', 'assumptions']],
    [AISuggestionType.SCOPE, ['inScope', 'outOfScope', 'recommendedMilestones']],
    [AISuggestionType.TASK_BREAKDOWN, ['tasks']],
    [AISuggestionType.PRIORITY, ['recommendations']],
  ])('defaults missing arrays for %s', (type, arrayKeys) => {
    const parsed = JSON.parse(validateAIResponse(type, '{}'));

    expect(parsed.summary).toBe('');
    for (const key of arrayKeys) {
      expect(parsed[key]).toEqual([]);
    }
  });

  it('throws AppError 502 for malformed JSON', () => {
    expect(() => validateAIResponse(AISuggestionType.REQUIREMENTS, '{not json')).toThrow(
      AppError
    );

    try {
      validateAIResponse(AISuggestionType.REQUIREMENTS, '{not json');
    } catch (error) {
      expect(error.statusCode).toBe(502);
      expect(error.message).toMatch(/failed to parse ai response as json/i);
    }
  });

  it('throws AppError 400 for an unknown suggestion type', () => {
    try {
      validateAIResponse('NOPE', '{}');
      throw new Error('Expected validateAIResponse to throw');
    } catch (error) {
      expect(error).toBeInstanceOf(AppError);
      expect(error.statusCode).toBe(400);
      expect(error.message).toMatch(/unknown ai suggestion type/i);
    }
  });

  test.each([
    ['wrong array type', AISuggestionType.REQUIREMENTS, { functionalRequirements: 'nope' }],
    ['invalid task priority', AISuggestionType.TASK_BREAKDOWN, { tasks: [{ title: 'Task', priority: 'URGENT' }] }],
    ['invalid recommended priority', AISuggestionType.PRIORITY, { recommendations: [{ taskId: 'task-1', recommendedPriority: 'URGENT' }] }],
  ])('throws AppError 502 for %s', (_label, type, payload) => {
    try {
      validateAIResponse(type, JSON.stringify(payload));
      throw new Error('Expected validateAIResponse to throw');
    } catch (error) {
      expect(error).toBeInstanceOf(AppError);
      expect(error.statusCode).toBe(502);
      expect(error.message).toMatch(/failed zod schema validation/i);
    }
  });
});

describe('applyTaskBreakdownSchema', () => {
  it('accepts a valid payload and applies defaults', () => {
    const result = applyTaskBreakdownSchema.safeParse({
      tasks: [{ title: '  Task  ' }],
    });

    expect(result.success).toBe(true);
    expect(result.data).toEqual({
      tasks: [
        {
          title: 'Task',
          description: '',
          priority: TaskPriority.MEDIUM,
        },
      ],
    });
  });

  test.each(Object.values(TaskPriority))('accepts priority %s', (priority) => {
    const result = applyTaskBreakdownSchema.safeParse({
      tasks: [{ title: 'Task', priority }],
    });

    expect(result.success).toBe(true);
    expect(result.data.tasks[0].priority).toBe(priority);
  });

  test.each([
    ['empty tasks array', { tasks: [] }, 'tasks'],
    ['missing tasks', {}, 'tasks'],
    ['wrong tasks type', { tasks: 'nope' }, 'tasks'],
    ['missing title', { tasks: [{ description: 'x' }] }, 'tasks.0.title'],
    ['empty title', { tasks: [{ title: '' }] }, 'tasks.0.title'],
    ['title too long', { tasks: [{ title: 'a'.repeat(201) }] }, 'tasks.0.title'],
    ['description too long', { tasks: [{ title: 'Task', description: 'a'.repeat(2001) }] }, 'tasks.0.description'],
    ['invalid priority', { tasks: [{ title: 'Task', priority: 'URGENT' }] }, 'tasks.0.priority'],
  ])('rejects %s', (_label, payload, expectedPath) => {
    const result = applyTaskBreakdownSchema.safeParse(payload);

    expect(result.success).toBe(false);
    expect(
      result.error.issues.some((issue) => issue.path.join('.') === expectedPath)
    ).toBe(true);
  });

  test.failing(
    'BUG: rejects a whitespace-only task title as empty (aiResponse.schemas.js:73)',
    () => {
      const result = applyTaskBreakdownSchema.safeParse({
        tasks: [{ title: ' ' }],
      });

      expect(result.success).toBe(false);
    }
  );
});
