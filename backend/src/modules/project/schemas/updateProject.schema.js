const { z } = require('zod');
const ProjectType = require('../../../enums/ProjectType');

const updateProjectSchema = z.object({
  name: z
    .string()
    .min(2, 'Project name must be at least 2 characters long')
    .max(100, 'Project name cannot exceed 100 characters')
    .trim()
    .optional(),
  description: z
    .string()
    .max(500, 'Description cannot exceed 500 characters')
    .trim()
    .optional(),
  projectType: z.enum(Object.values(ProjectType)).optional(),
});

module.exports = updateProjectSchema;
