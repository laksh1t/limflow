const express = require('express');
const sprintController = require('./sprint.controller');
const validate = require('../../middleware/validate.middleware');
const authenticate = require('../../middleware/auth.middleware');
const { requireMember, requireRole } = require('../../middleware/rbac.middleware');
const ProjectRole = require('../../enums/ProjectRole');
const createSprintSchema = require('./schemas/createSprint.schema');
const updateSprintSchema = require('./schemas/updateSprint.schema');
const completeSprintSchema = require('./schemas/completeSprint.schema');

const router = express.Router({ mergeParams: true });

router.use(authenticate, requireMember);

const canManageSprint = requireRole(ProjectRole.PROJECT_MANAGER, ProjectRole.TEAM_LEAD);

router.post('/', canManageSprint, validate(createSprintSchema), sprintController.createSprint);
router.get('/', sprintController.getSprints);
router.get('/:sprintId', sprintController.getSprint);
router.patch('/:sprintId', canManageSprint, validate(updateSprintSchema), sprintController.updateSprint);
router.delete('/:sprintId', canManageSprint, sprintController.deleteSprint);

router.patch('/:sprintId/start', canManageSprint, sprintController.startSprint);
router.patch('/:sprintId/complete', canManageSprint, validate(completeSprintSchema), sprintController.completeSprint);

module.exports = router;
