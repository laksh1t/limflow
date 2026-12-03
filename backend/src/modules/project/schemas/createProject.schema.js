const { z } = require('zod');
const ProjectType = require('../../../enums/ProjectType');
const WorkflowType = require('../../../enums/WorkflowType');

const createProjectSchema = z.object({
  name: z
    .string({ required_error: 'Project name is required' })
    .min(2, 'Project name must be at least 2 characters long')
    .max(100, 'Project name cannot exceed 100 characters')
    .trim(),
  description: z
    .string()
    .max(500, 'Description cannot exceed 500 characters')
    .trim()
    .optional(),
  projectType: z.enum(Object.values(ProjectType), {
    required_error: 'Project type is required (COLLEGE, HACKATHON, OTHER)',
  }),
  workflowType: z.enum(Object.values(WorkflowType), {
    required_error: 'Workflow type is required (SCRUM, KANBAN)',
  }),
});

module.exports = createProjectSchema;
