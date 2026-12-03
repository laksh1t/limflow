const { z } = require('zod');

const updateSubtaskSchema = z.object({
  title: z
    .string()
    .min(1, 'Subtask title cannot be empty')
    .max(200, 'Subtask title cannot exceed 200 characters')
    .trim()
    .optional(),
  isCompleted: z
    .boolean()
    .optional(),
});

module.exports = updateSubtaskSchema;
