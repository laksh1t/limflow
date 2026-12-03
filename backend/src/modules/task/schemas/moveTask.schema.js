const { z } = require('zod');

const moveTaskSchema = z.object({
  columnId: z
    .string({ required_error: 'columnId is required' })
    .min(1, 'columnId cannot be empty')
    .trim(),
  position: z
    .number({ required_error: 'position is required' })
    .int('position must be an integer')
    .min(0, 'position must be >= 0'),
});

module.exports = moveTaskSchema;
