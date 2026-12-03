const projectService = require('./project.service');
const { successResponse } = require('../../utils/apiResponse');

class ProjectController {
  async createProject(req, res, next) {
    try {
      const data = await projectService.createProject(req.user.id, req.body);
      return successResponse(res, data, 201, 'Project created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getProjects(req, res, next) {
    try {
      const data = await projectService.getUserProjects(req.user.id);
      return successResponse(res, data, 200, 'User projects fetched successfully');
    } catch (error) {
      next(error);
    }
  }

  async getProject(req, res, next) {
    try {
      const data = await projectService.getProjectById(req.params.projectId);
      return successResponse(res, data, 200, 'Project fetched successfully');
    } catch (error) {
      next(error);
    }
  }

  async updateProject(req, res, next) {
    try {
      const data = await projectService.updateProject(req.params.projectId, req.body);
      return successResponse(res, data, 200, 'Project updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteProject(req, res, next) {
    try {
      await projectService.deleteProject(req.params.projectId);
      return successResponse(res, null, 200, 'Project deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  async addMember(req, res, next) {
    try {
      const data = await projectService.addMember(req.params.projectId, req.body.userId, req.body.role);
      return successResponse(res, data, 201, 'Member added successfully');
    } catch (error) {
      next(error);
    }
  }

  async removeMember(req, res, next) {
    try {
      await projectService.removeMember(req.params.projectId, req.params.userId);
      return successResponse(res, null, 200, 'Member removed successfully');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ProjectController();
