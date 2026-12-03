const express = require('express');
const aiController = require('./ai.controller');
const validate = require('../../middleware/validate.middleware');
const authenticate = require('../../middleware/auth.middleware');
const { requireMember, requireRole } = require('../../middleware/rbac.middleware');
const ProjectRole = require('../../enums/ProjectRole');
const generateSuggestionSchema = require('./schemas/generateSuggestion.schema');
const reviewSuggestionSchema = require('./schemas/reviewSuggestion.schema');

const router = express.Router({ mergeParams: true });

router.use(authenticate, requireMember);

const canAccessAI = requireRole(ProjectRole.PROJECT_MANAGER, ProjectRole.TEAM_LEAD);
const canReviewOrApply = requireRole(ProjectRole.PROJECT_MANAGER);

router.post('/generate', canAccessAI, validate(generateSuggestionSchema), aiController.generateSuggestion);
router.get('/suggestions', canAccessAI, aiController.getSuggestions);
router.patch('/suggestions/:suggestionId/review', canReviewOrApply, validate(reviewSuggestionSchema), aiController.reviewSuggestion);
router.post('/suggestions/:suggestionId/apply', canReviewOrApply, aiController.applySuggestion);

module.exports = router;
