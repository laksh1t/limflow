const { z } = require('zod');

const createCommentSchema = z.object({
  content: z
    .string({ required_error: 'Comment content is required' })
    .min(1, 'Comment content cannot be empty')
    .max(2000, 'Comment content cannot exceed 2000 characters')
    .trim(),
});

module.exports = createCommentSchema;
