const projectRepository = require('./project.repository');
const authRepository = require('../auth/auth.repository');
const AppError = require('../../utils/AppError');
const ProjectRole = require('../../enums/ProjectRole');

class ProjectService {
  async createProject(creatorId, data) {
    return await projectRepository.create(creatorId, data);
  }

  async getUserProjects(userId) {
    return await projectRepository.findAllForUser(userId);
  }

  async getProjectById(projectId) {
    const project = await projectRepository.findById(projectId);
    if (!project) {
      throw new AppError('Project not found', 404);
    }
    return project;
  }

  async updateProject(projectId, data) {
    await this.getProjectById(projectId); // verify exists
    return await projectRepository.update(projectId, data);
  }

  async deleteProject(projectId) {
    await this.getProjectById(projectId); // verify exists
    return await projectRepository.delete(projectId);
  }

  async addMember(projectId, userId, role) {
    const user = await authRepository.findById(userId);
    if (!user) {
      throw new AppError('User to add not found', 404);
    }

    const existingMember = await projectRepository.findMember(projectId, userId);
    if (existingMember) {
      throw new AppError('User is already a member of this project', 409);
    }

    return await projectRepository.addMember(projectId, userId, role);
  }

  async removeMember(projectId, targetUserId) {
    const member = await projectRepository.findMember(projectId, targetUserId);
    if (!member) {
      throw new AppError('Project member not found', 404);
    }

    if (member.role === ProjectRole.PROJECT_MANAGER) {
      const managerCount = await projectRepository.countManagers(projectId);
      if (managerCount <= 1) {
        throw new AppError('Cannot remove the only Project Manager from the project. Assign another Project Manager first.', 400);
      }
    }

    return await projectRepository.removeMember(projectId, targetUserId);
  }
}

module.exports = new ProjectService();
