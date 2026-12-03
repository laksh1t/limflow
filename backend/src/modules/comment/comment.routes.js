const express = require('express');
const commentController = require('./comment.controller');
const validate = require('../../middleware/validate.middleware');
const authenticate = require('../../middleware/auth.middleware');
const { requireMember } = require('../../middleware/rbac.middleware');
const createCommentSchema = require('./schemas/createComment.schema');

const router = express.Router({ mergeParams: true });

router.use(authenticate, requireMember);

router.get('/', commentController.getComments);
router.post('/', validate(createCommentSchema), commentController.createComment);
router.delete('/:commentId', commentController.deleteComment);

module.exports = router;
