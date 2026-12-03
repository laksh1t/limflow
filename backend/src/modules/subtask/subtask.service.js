const subtaskRepository = require('./subtask.repository');
const taskService = require('../task/task.service');
const AppError = require('../../utils/AppError');
const ProjectRole = require('../../enums/ProjectRole');

class SubtaskService {
  checkPermission(task, user, memberRole) {
    const isPMorTL = memberRole === ProjectRole.PROJECT_MANAGER || memberRole === ProjectRole.TEAM_LEAD;
    if (!isPMorTL && task.assigneeId !== user.id) {
      throw new AppError('Access denied. Team Members can only manage subtasks for tasks assigned to themselves.', 403);
    }
  }

  async getSubtasks(projectId, taskId) {
    // No redundant task ownership check here: requireMember middleware already
    // verified the user belongs to the project, and taskId is scoped in the URL.
    return await subtaskRepository.findAllForTask(taskId);
  }

  async createSubtask(projectId, taskId, { title }, user, memberRole) {
    const task = await taskService.getTaskById(projectId, taskId);
    this.checkPermission(task, user, memberRole);

    const maxPos = await subtaskRepository.getMaxPosition(taskId);
    const position = maxPos + 1;

    return await subtaskRepository.create(taskId, title, position);
  }

  async getSubtaskById(projectId, taskId, subtaskId) {
    const subtask = await subtaskRepository.findById(subtaskId);
    if (!subtask || subtask.task.id !== taskId || subtask.task.column.board.projectId !== projectId) {
      throw new AppError('Subtask not found for this task in this project', 404);
    }
    return subtask;
  }

  async updateSubtask(projectId, taskId, subtaskId, data, user, memberRole) {
    const subtask = await this.getSubtaskById(projectId, taskId, subtaskId);
    this.checkPermission(subtask.task, user, memberRole);
    return await subtaskRepository.update(subtaskId, data);
  }

  async deleteSubtask(projectId, taskId, subtaskId, user, memberRole) {
    const subtask = await this.getSubtaskById(projectId, taskId, subtaskId);
    this.checkPermission(subtask.task, user, memberRole);
    return await subtaskRepository.delete(subtaskId);
  }

  async reorderSubtask(projectId, taskId, subtaskId, { position }, user, memberRole) {
    const subtask = await this.getSubtaskById(projectId, taskId, subtaskId);
    this.checkPermission(subtask.task, user, memberRole);

    const maxPos = await subtaskRepository.getMaxPosition(taskId);
    const clampedPos = Math.max(0, Math.min(position, maxPos));

    return await subtaskRepository.reorder(taskId, subtaskId, subtask.position, clampedPos);
  }
}

module.exports = new SubtaskService();
