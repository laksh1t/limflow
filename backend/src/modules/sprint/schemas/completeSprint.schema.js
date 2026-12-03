const { z } = require('zod');

const completeSprintSchema = z.object({
  moveIncompleteTasks: z.boolean().default(false).optional(),
});

module.exports = completeSprintSchema;
