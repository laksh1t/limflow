const sprintRepository = require('./sprint.repository');
const projectRepository = require('../project/project.repository');
const { canTransitionSprint } = require('../../stateMachines/sprint.stateMachine');
const AppError = require('../../utils/AppError');
const SprintStatus = require('../../enums/SprintStatus');
const TaskStatus = require('../../enums/TaskStatus');
const WorkflowType = require('../../enums/WorkflowType');

class SprintService {
  async createSprint(projectId, data) {
    const project = await projectRepository.findById(projectId);
    if (!project) {
      throw new AppError('Project not found', 404);
    }

    if (project.workflowType === WorkflowType.KANBAN) {
      throw new AppError('Kanban projects do not use sprints. Cannot create sprint for a Kanban project.', 400);
    }

    return await sprintRepository.create(projectId, data);
  }

  async getSprints(projectId) {
    const project = await projectRepository.findById(projectId);
    if (!project) {
      throw new AppError('Project not found', 404);
    }
    return await sprintRepository.findAllForProject(projectId);
  }

  async getSprintById(projectId, sprintId) {
    const sprint = await sprintRepository.findById(sprintId);
    if (!sprint || sprint.projectId !== projectId) {
      throw new AppError('Sprint not found in this project', 404);
    }
    return sprint;
  }

  async updateSprint(projectId, sprintId, data) {
    const sprint = await this.getSprintById(projectId, sprintId);

    if (sprint.status !== SprintStatus.PLANNED) {
      throw new AppError('Cannot edit sprint name, goal, or dates after a sprint becomes ACTIVE or COMPLETED.', 400);
    }

    return await sprintRepository.update(sprintId, data);
  }

  async deleteSprint(projectId, sprintId) {
    await this.getSprintById(projectId, sprintId);
    return await sprintRepository.delete(sprintId);
  }

  async startSprint(projectId, sprintId) {
    const sprint = await this.getSprintById(projectId, sprintId);

    if (!canTransitionSprint(sprint.status, SprintStatus.ACTIVE)) {
      throw new AppError(`Cannot start sprint from status ${sprint.status}`, 400);
    }

    const activeSprint = await sprintRepository.findActiveByProjectId(projectId);
    if (activeSprint && activeSprint.id !== sprintId) {
      throw new AppError(`Project already has an ACTIVE sprint (${activeSprint.name}). Complete it before starting a new one.`, 409);
    }

    return await sprintRepository.update(sprintId, {
      status: SprintStatus.ACTIVE,
      startDate: new Date(),
    });
  }

  async completeSprint(projectId, sprintId, { moveIncompleteTasks = false }) {
    const sprint = await this.getSprintById(projectId, sprintId);

    if (!canTransitionSprint(sprint.status, SprintStatus.COMPLETED)) {
      throw new AppError(`Cannot complete sprint from status ${sprint.status}`, 400);
    }

    const unfinishedTasks = sprint.tasks.filter((t) => t.status !== TaskStatus.DONE);

    if (unfinishedTasks.length > 0 && !moveIncompleteTasks) {
      throw new AppError(`Cannot complete sprint: ${unfinishedTasks.length} unfinished tasks remain. Provide moveIncompleteTasks: true to move them to the Backlog.`, 409);
    }

    const project = await projectRepository.findById(projectId);
    const backlogColumn = project.board ? await sprintRepository.findBacklogColumn(project.board.id) : null;

    if (unfinishedTasks.length > 0 && !backlogColumn) {
      throw new AppError('Cannot locate BACKLOG column by mappedStatus to move unfinished tasks.', 500);
    }

    return await sprintRepository.completeSprint(sprintId, backlogColumn, unfinishedTasks.map((t) => t.id));
  }
}

module.exports = new SprintService();
