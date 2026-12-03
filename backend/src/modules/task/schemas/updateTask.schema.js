const { z } = require('zod');
const TaskPriority = require('../../../enums/TaskPriority');

const updateTaskSchema = z.object({
  title: z
    .string()
    .min(1, 'Task title cannot be empty')
    .max(200, 'Task title cannot exceed 200 characters')
    .trim()
    .optional(),
  description: z
    .string()
    .max(2000, 'Description cannot exceed 2000 characters')
    .trim()
    .optional()
    .nullable(),
  priority: z
    .enum(Object.values(TaskPriority))
    .optional(),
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

module.exports = updateTaskSchema;
