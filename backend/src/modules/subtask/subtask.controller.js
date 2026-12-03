const subtaskService = require('./subtask.service');
const { successResponse } = require('../../utils/apiResponse');

class SubtaskController {
  async getSubtasks(req, res, next) {
    try {
      const data = await subtaskService.getSubtasks(req.params.projectId, req.params.taskId);
      return successResponse(res, data, 200, 'Subtasks fetched successfully');
    } catch (error) {
      next(error);
    }
  }

  async createSubtask(req, res, next) {
    try {
      const data = await subtaskService.createSubtask(req.params.projectId, req.params.taskId, req.body, req.user, req.memberRole);
      return successResponse(res, data, 201, 'Subtask created successfully');
    } catch (error) {
      next(error);
    }
  }

  async updateSubtask(req, res, next) {
    try {
      const data = await subtaskService.updateSubtask(req.params.projectId, req.params.taskId, req.params.subtaskId, req.body, req.user, req.memberRole);
      return successResponse(res, data, 200, 'Subtask updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteSubtask(req, res, next) {
    try {
      await subtaskService.deleteSubtask(req.params.projectId, req.params.taskId, req.params.subtaskId, req.user, req.memberRole);
      return successResponse(res, null, 200, 'Subtask deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  async reorderSubtask(req, res, next) {
    try {
      const data = await subtaskService.reorderSubtask(req.params.projectId, req.params.taskId, req.params.subtaskId, req.body, req.user, req.memberRole);
      return successResponse(res, data, 200, 'Subtask reordered successfully');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new SubtaskController();
