const express = require('express');
const taskController = require('./task.controller');
const validate = require('../../middleware/validate.middleware');
const authenticate = require('../../middleware/auth.middleware');
const { requireMember } = require('../../middleware/rbac.middleware');
const createTaskSchema = require('./schemas/createTask.schema');
const updateTaskSchema = require('./schemas/updateTask.schema');
const moveTaskSchema = require('./schemas/moveTask.schema');

const router = express.Router({ mergeParams: true });

router.use(authenticate, requireMember);

router.post('/', validate(createTaskSchema), taskController.createTask);
router.get('/', taskController.getTasks);
router.get('/:taskId', taskController.getTask);
router.patch('/:taskId', validate(updateTaskSchema), taskController.updateTask);
router.delete('/:taskId', taskController.deleteTask);
router.patch('/:taskId/move', validate(moveTaskSchema), taskController.moveTask);

module.exports = router;
