const { z } = require('zod');

const reorderSubtaskSchema = z.object({
  position: z
    .number({ required_error: 'position is required' })
    .int('position must be an integer')
    .min(0, 'position must be >= 0'),
});

module.exports = reorderSubtaskSchema;
