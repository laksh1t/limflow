const { z } = require('zod');
const TaskPriority = require('../../../enums/TaskPriority');

const createTaskSchema = z.object({
  title: z
    .string({ required_error: 'Task title is required' })
    .min(1, 'Task title cannot be empty')
    .max(200, 'Task title cannot exceed 200 characters')
    .trim(),
  description: z
    .string()
    .max(2000, 'Description cannot exceed 2000 characters')
    .trim()
    .optional()
    .nullable(),
  priority: z
    .enum(Object.values(TaskPriority))
    .default(TaskPriority.MEDIUM),
  assigneeId: z
    .string()
    .trim()
    .optional()
    .nullable(),
  sprintId: z
    .string()
    .trim()
    .optional()
    .nullable(),
});

module.exports = createTaskSchema;
