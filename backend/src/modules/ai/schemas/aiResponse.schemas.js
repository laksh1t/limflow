const { z } = require('zod');
const AISuggestionType = require('../../../enums/AISuggestionType');
const TaskPriority = require('../../../enums/TaskPriority');
const AppError = require('../../../utils/AppError');

const requirementResponseSchema = z.object({
  summary: z.string().optional().default(''),
  functionalRequirements: z.array(z.string()).default([]),
  nonFunctionalRequirements: z.array(z.string()).default([]),
  assumptions: z.array(z.string()).default([]),
});

const scopeResponseSchema = z.object({
  summary: z.string().optional().default(''),
  inScope: z.array(z.string()).default([]),
  outOfScope: z.array(z.string()).default([]),
  recommendedMilestones: z.array(z.string()).default([]),
});

const taskBreakdownResponseSchema = z.object({
  summary: z.string().optional().default(''),
  tasks: z.array(
    z.object({
      title: z.string().min(1),
      description: z.string().optional().default(''),
      priority: z.nativeEnum(TaskPriority).default(TaskPriority.MEDIUM),
    })
  ).default([]),
});

const priorityResponseSchema = z.object({
  summary: z.string().optional().default(''),
  recommendations: z.array(
    z.object({
      taskId: z.string(),
      recommendedPriority: z.nativeEnum(TaskPriority),
      reason: z.string().optional().default(''),
    })
  ).default([]),
});

const SCHEMA_MAP = {
  [AISuggestionType.REQUIREMENTS]: requirementResponseSchema,
  [AISuggestionType.SCOPE]: scopeResponseSchema,
  [AISuggestionType.TASK_BREAKDOWN]: taskBreakdownResponseSchema,
  [AISuggestionType.PRIORITY]: priorityResponseSchema,
};

function validateAIResponse(type, rawResponseString) {
  let parsedJson;
  try {
    parsedJson = typeof rawResponseString === 'string' ? JSON.parse(rawResponseString) : rawResponseString;
  } catch (err) {
    throw new AppError('Failed to parse AI response as JSON', 502);
  }

  const schema = SCHEMA_MAP[type];
  if (!schema) {
    throw new AppError(`Unknown AI suggestion type: ${type}`, 400);
  }

  const result = schema.safeParse(parsedJson);
  if (!result.success) {
    throw new AppError(`AI response failed Zod schema validation: ${result.error.message}`, 502);
  }

  return JSON.stringify(result.data);
}

const applyTaskBreakdownSchema = z.object({
  tasks: z.array(
    z.object({
      title: z.string().min(1, 'Task title is required').max(200, 'Task title cannot exceed 200 characters').trim(),
      description: z.string().max(2000, 'Description cannot exceed 2000 characters').trim().optional().default(''),
      priority: z.enum(Object.values(TaskPriority)).default(TaskPriority.MEDIUM),
    })
  ).min(1, 'At least one task must be selected'),
});

module.exports = {
  validateAIResponse,
  applyTaskBreakdownSchema,
  requirementResponseSchema,
  scopeResponseSchema,
  taskBreakdownResponseSchema,
  priorityResponseSchema,
};
