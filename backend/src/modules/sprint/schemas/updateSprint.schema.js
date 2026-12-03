const { z } = require('zod');

const updateSprintSchema = z.object({
  name: z
    .string()
    .min(1, 'Sprint name cannot be empty')
    .max(100, 'Sprint name cannot exceed 100 characters')
    .trim()
    .optional(),
  goal: z
    .string()
    .max(500, 'Sprint goal cannot exceed 500 characters')
    .trim()
    .optional()
    .nullable(),
  startDate: z
    .string()
    .datetime({ message: 'startDate must be a valid ISO datetime string' })
    .optional()
    .nullable(),
  endDate: z
    .string()
    .datetime({ message: 'endDate must be a valid ISO datetime string' })
    .optional()
    .nullable(),
}).refine((data) => {
  if (data.startDate && data.endDate) {
    return new Date(data.startDate) < new Date(data.endDate);
  }
  return true;
}, {
  message: 'startDate must be strictly before endDate',
  path: ['endDate'],
});

module.exports = updateSprintSchema;
