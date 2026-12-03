const express = require('express');
const projectController = require('./project.controller');
const validate = require('../../middleware/validate.middleware');
const authenticate = require('../../middleware/auth.middleware');
const { requireMember, requireRole } = require('../../middleware/rbac.middleware');
const ProjectRole = require('../../enums/ProjectRole');
const createProjectSchema = require('./schemas/createProject.schema');
const updateProjectSchema = require('./schemas/updateProject.schema');
const addMemberSchema = require('./schemas/addMember.schema');

const router = express.Router();

// All project routes require authentication
router.use(authenticate);

router.post('/', validate(createProjectSchema), projectController.createProject);
router.get('/', projectController.getProjects);

router.get('/:projectId', requireMember, projectController.getProject);
router.patch('/:projectId', requireRole(ProjectRole.PROJECT_MANAGER), validate(updateProjectSchema), projectController.updateProject);
router.delete('/:projectId', requireRole(ProjectRole.PROJECT_MANAGER), projectController.deleteProject);

router.post('/:projectId/members', requireRole(ProjectRole.PROJECT_MANAGER), validate(addMemberSchema), projectController.addMember);
router.delete('/:projectId/members/:userId', requireRole(ProjectRole.PROJECT_MANAGER), projectController.removeMember);

module.exports = router;
