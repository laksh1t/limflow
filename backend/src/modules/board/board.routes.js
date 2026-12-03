const express = require('express');
const boardController = require('./board.controller');
const authenticate = require('../../middleware/auth.middleware');
const { requireMember } = require('../../middleware/rbac.middleware');

const router = express.Router({ mergeParams: true });

router.use(authenticate, requireMember);

router.get('/', boardController.getBoard);

module.exports = router;
