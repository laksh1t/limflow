const taskRepository = require('./task.repository');
const projectRepository = require('../project/project.repository');
const { canMove } = require('../../stateMachines/task.stateMachine');
const AppError = require('../../utils/AppError');
const ProjectRole = require('../../enums/ProjectRole');
const WorkflowType = require('../../enums/WorkflowType');

class TaskService {
  async createTask(projectId, creatorId, data) {
    const project = await projectRepository.findById(projectId);
    if (!project || !project.board) {
      throw new AppError('Project or project board not found', 404);
    }

    if (data.sprintId && project.workflowType === WorkflowType.KANBAN) {
      throw new AppError('Kanban projects do not use sprints. Cannot assign task to a sprint.', 400);
    }

    const firstColumn = await taskRepository.findFirstColumn(project.board.id);
    if (!firstColumn) {
      throw new AppError('No columns found for this project board', 500);
    }

    const maxPos = await taskRepository.getMaxPosition(firstColumn.id);
    const position = maxPos + 1;

    return await taskRepository.create({
      ...data,
      columnId: firstColumn.id,
      status: firstColumn.mappedStatus,
      position,
      createdById: creatorId,
    });
  }

  async getTasks(projectId, filters) {
    const project = await projectRepository.findById(projectId);
    if (!project) {
      throw new AppError('Project not found', 404);
    }
    return await taskRepository.findAllForProject(projectId, filters);
  }

  async getTaskById(projectId, taskId) {
    const task = await taskRepository.findById(taskId);
    if (!task || task.column.board.projectId !== projectId) {
      throw new AppError('Task not found in this project', 404);
    }
    return task;
  }

  async updateTask(projectId, taskId, data) {
    await this.getTaskById(projectId, taskId);

    if (data.sprintId !== undefined && data.sprintId !== null) {
      const project = await projectRepository.findById(projectId);
      if (project.workflowType === WorkflowType.KANBAN) {
        throw new AppError('Kanban projects do not use sprints. Cannot assign task to a sprint.', 400);
      }
    }

    return await taskRepository.update(taskId, data);
  }

  async deleteTask(projectId, taskId, user, memberRole) {
    const task = await this.getTaskById(projectId, taskId);

    const isPMorTL = memberRole === ProjectRole.PROJECT_MANAGER || memberRole === ProjectRole.TEAM_LEAD;
    const isCreator = task.createdById === user.id;

    if (!isPMorTL && !isCreator) {
      throw new AppError('Access denied. You can only delete tasks if you are Project Manager, Team Lead, or the original task creator.', 403);
    }

    return await taskRepository.delete(taskId);
  }

  async moveTask(projectId, taskId, { columnId, position }, user, memberRole) {
    const task = await this.getTaskById(projectId, taskId);

    // Permission check: PM and TL can move any task. Team Member can move only tasks assigned to themselves.
    const isPMorTL = memberRole === ProjectRole.PROJECT_MANAGER || memberRole === ProjectRole.TEAM_LEAD;
    if (!isPMorTL && task.assigneeId !== user.id) {
      throw new AppError('Access denied. Team Members can only move tasks assigned to themselves.', 403);
    }

    const targetColumn = await taskRepository.findColumnById(columnId);
    if (!targetColumn || targetColumn.board.projectId !== projectId) {
      throw new AppError('Target column not found in this project', 404);
    }

    // State machine check: allow if same status, otherwise verify transition
    if (task.status !== targetColumn.mappedStatus && !canMove(task.status, targetColumn.mappedStatus)) {
      throw new AppError(`Invalid state transition: Cannot move task from ${task.status} to ${targetColumn.mappedStatus}`, 400);
    }

    // Position clamping
    const maxPos = await taskRepository.getMaxPosition(columnId);
    const isSameColumn = task.columnId === columnId;
    const maxValidPos = isSameColumn ? maxPos : maxPos + 1;
    const clampedPos = Math.max(0, Math.min(position, maxValidPos));

    return await taskRepository.moveTask(taskId, columnId, clampedPos, targetColumn.mappedStatus);
  }
}

module.exports = new TaskService();
