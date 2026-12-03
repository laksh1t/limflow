const { z } = require('zod');

const createSubtaskSchema = z.object({
  title: z
    .string({ required_error: 'Subtask title is required' })
    .min(1, 'Subtask title cannot be empty')
    .max(200, 'Subtask title cannot exceed 200 characters')
    .trim(),
});

module.exports = createSubtaskSchema;
