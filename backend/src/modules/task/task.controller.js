const taskService = require('./task.service');
const { successResponse } = require('../../utils/apiResponse');

class TaskController {
  async createTask(req, res, next) {
    try {
      const data = await taskService.createTask(req.params.projectId, req.user.id, req.body);
      return successResponse(res, data, 201, 'Task created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getTasks(req, res, next) {
    try {
      const data = await taskService.getTasks(req.params.projectId, req.query);
      return successResponse(res, data, 200, 'Tasks fetched successfully');
    } catch (error) {
      next(error);
    }
  }

  async getTask(req, res, next) {
    try {
      const data = await taskService.getTaskById(req.params.projectId, req.params.taskId);
      return successResponse(res, data, 200, 'Task fetched successfully');
    } catch (error) {
      next(error);
    }
  }

  async updateTask(req, res, next) {
    try {
      const data = await taskService.updateTask(req.params.projectId, req.params.taskId, req.body);
      return successResponse(res, data, 200, 'Task updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteTask(req, res, next) {
    try {
      await taskService.deleteTask(req.params.projectId, req.params.taskId, req.user, req.memberRole);
      return successResponse(res, null, 200, 'Task deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  async moveTask(req, res, next) {
    try {
      const data = await taskService.moveTask(req.params.projectId, req.params.taskId, req.body, req.user, req.memberRole);
      return successResponse(res, data, 200, 'Task moved successfully');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new TaskController();
