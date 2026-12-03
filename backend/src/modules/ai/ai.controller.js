const aiService = require('./ai.service');
const { successResponse } = require('../../utils/apiResponse');

class AIController {
  async generateSuggestion(req, res, next) {
    try {
      const data = await aiService.generateSuggestion(req.params.projectId, req.body.type, req.body.promptInput, req.user, req.body.brief);
      return successResponse(res, data, 201, 'AI suggestion generated and saved as PENDING');
    } catch (error) {
      next(error);
    }
  }

  async getSuggestions(req, res, next) {
    try {
      const data = await aiService.getSuggestions(req.params.projectId);
      return successResponse(res, data, 200, 'AI suggestions fetched successfully');
    } catch (error) {
      next(error);
    }
  }

  async reviewSuggestion(req, res, next) {
    try {
      const data = await aiService.reviewSuggestion(req.params.projectId, req.params.suggestionId, req.body.status, req.memberRole);
      return successResponse(res, data, 200, `AI suggestion marked as ${req.body.status}`);
    } catch (error) {
      next(error);
    }
  }

  async applySuggestion(req, res, next) {
    try {
      const data = await aiService.applySuggestion(req.params.projectId, req.params.suggestionId, req.user, req.memberRole, req.body);
      return successResponse(res, data, 200, 'AI suggestion applied successfully to project data');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AIController();
