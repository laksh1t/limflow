const commentService = require('./comment.service');
const { successResponse } = require('../../utils/apiResponse');

class CommentController {
  async getComments(req, res, next) {
    try {
      const data = await commentService.getComments(req.params.projectId, req.params.taskId);
      return successResponse(res, data, 200, 'Comments fetched successfully');
    } catch (error) {
      next(error);
    }
  }

  async createComment(req, res, next) {
    try {
      const data = await commentService.createComment(req.params.projectId, req.params.taskId, req.user.id, req.body);
      return successResponse(res, data, 201, 'Comment created successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteComment(req, res, next) {
    try {
      await commentService.deleteComment(req.params.projectId, req.params.taskId, req.params.commentId, req.user, req.memberRole);
      return successResponse(res, null, 200, 'Comment deleted successfully');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new CommentController();
