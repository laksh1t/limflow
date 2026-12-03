const sprintService = require('./sprint.service');
const { successResponse } = require('../../utils/apiResponse');

class SprintController {
  async createSprint(req, res, next) {
    try {
      const data = await sprintService.createSprint(req.params.projectId, req.body);
      return successResponse(res, data, 201, 'Sprint created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getSprints(req, res, next) {
    try {
      const data = await sprintService.getSprints(req.params.projectId);
      return successResponse(res, data, 200, 'Sprints fetched successfully');
    } catch (error) {
      next(error);
    }
  }

  async getSprint(req, res, next) {
    try {
      const data = await sprintService.getSprintById(req.params.projectId, req.params.sprintId);
      return successResponse(res, data, 200, 'Sprint fetched successfully');
    } catch (error) {
      next(error);
    }
  }

  async updateSprint(req, res, next) {
    try {
      const data = await sprintService.updateSprint(req.params.projectId, req.params.sprintId, req.body);
      return successResponse(res, data, 200, 'Sprint updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteSprint(req, res, next) {
    try {
      await sprintService.deleteSprint(req.params.projectId, req.params.sprintId);
      return successResponse(res, null, 200, 'Sprint deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  async startSprint(req, res, next) {
    try {
      const data = await sprintService.startSprint(req.params.projectId, req.params.sprintId);
      return successResponse(res, data, 200, 'Sprint started successfully');
    } catch (error) {
      next(error);
    }
  }

  async completeSprint(req, res, next) {
    try {
      const data = await sprintService.completeSprint(req.params.projectId, req.params.sprintId, req.body || {});
      return successResponse(res, data, 200, 'Sprint completed successfully');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new SprintController();
