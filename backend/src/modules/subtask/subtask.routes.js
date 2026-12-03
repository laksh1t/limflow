const express = require('express');
const subtaskController = require('./subtask.controller');
const validate = require('../../middleware/validate.middleware');
const authenticate = require('../../middleware/auth.middleware');
const { requireMember } = require('../../middleware/rbac.middleware');
const createSubtaskSchema = require('./schemas/createSubtask.schema');
const updateSubtaskSchema = require('./schemas/updateSubtask.schema');
const reorderSubtaskSchema = require('./schemas/reorderSubtask.schema');

const router = express.Router({ mergeParams: true });

router.use(authenticate, requireMember);

router.get('/', subtaskController.getSubtasks);
router.post('/', validate(createSubtaskSchema), subtaskController.createSubtask);
router.patch('/:subtaskId', validate(updateSubtaskSchema), subtaskController.updateSubtask);
router.delete('/:subtaskId', subtaskController.deleteSubtask);
router.patch('/:subtaskId/reorder', validate(reorderSubtaskSchema), subtaskController.reorderSubtask);

module.exports = router;
