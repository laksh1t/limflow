const { z } = require('zod');
const ProjectType = require('../../../enums/ProjectType');

const briefSchema = z.object({
  problem: z
    .string({ error: 'Problem statement is required' })
    .trim()
    .min(10, 'Problem statement must be at least 10 characters long')
    .max(1000, 'Problem statement cannot exceed 1000 characters'),
  context: z.enum(Object.values(ProjectType), {
    error: 'Context is required and must be one of COLLEGE, HACKATHON, OTHER',
  }),
  timeAndTeam: z
    .string({ error: 'Time and team is required' })
    .trim()
    .min(3, 'Time and team must be at least 3 characters long')
    .max(300, 'Time and team cannot exceed 300 characters'),
  mustHaves: z
    .string({ error: 'Must-have features are required' })
    .trim()
    .min(3, 'Must-have features must be at least 3 characters long')
    .max(1000, 'Must-have features cannot exceed 1000 characters'),
  niceToHaves: z
    .string()
    .trim()
    .max(1000, 'Nice-to-have features cannot exceed 1000 characters')
    .optional(),
  platform: z
    .string()
    .trim()
    .max(500, 'Platform and constraints cannot exceed 500 characters')
    .optional(),
});

module.exports = briefSchema;
