const { z } = require('zod');
const ProjectRole = require('../../../enums/ProjectRole');

const addMemberSchema = z.object({
  userId: z
    .string({ required_error: 'userId is required' })
    .min(1, 'userId cannot be empty')
    .trim(),
  role: z
    .enum(Object.values(ProjectRole))
    .default(ProjectRole.TEAM_MEMBER),
});

module.exports = addMemberSchema;
