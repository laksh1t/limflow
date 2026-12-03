const prisma = require('../../config/prisma');
const TaskStatus = require('../../enums/TaskStatus');
const WorkflowType = require('../../enums/WorkflowType');
const ProjectRole = require('../../enums/ProjectRole');

const COLUMNS = {
  [WorkflowType.SCRUM]: [
    { name: 'Backlog',     position: 0, mappedStatus: TaskStatus.BACKLOG },
    { name: 'Todo',        position: 1, mappedStatus: TaskStatus.TODO },
    { name: 'In Progress', position: 2, mappedStatus: TaskStatus.IN_PROGRESS },
    { name: 'Review',      position: 3, mappedStatus: TaskStatus.IN_REVIEW },
    { name: 'Done',        position: 4, mappedStatus: TaskStatus.DONE },
  ],
  [WorkflowType.KANBAN]: [
    { name: 'Todo',        position: 0, mappedStatus: TaskStatus.TODO },
    { name: 'In Progress', position: 1, mappedStatus: TaskStatus.IN_PROGRESS },
    { name: 'Review',      position: 2, mappedStatus: TaskStatus.IN_REVIEW },
    { name: 'Done',        position: 3, mappedStatus: TaskStatus.DONE },
  ],
};

class ProjectRepository {
  async create(creatorId, data) {
    return await prisma.$transaction(async (tx) => {
      const project = await tx.project.create({
        data: {
          name: data.name,
          description: data.description,
          projectType: data.projectType,
          workflowType: data.workflowType,
          createdById: creatorId,
        },
      });

      await tx.projectMember.create({
        data: {
          userId: creatorId,
          projectId: project.id,
          role: ProjectRole.PROJECT_MANAGER,
        },
      });

      const board = await tx.board.create({
        data: { projectId: project.id },
      });

      await tx.column.createMany({
        data: COLUMNS[data.workflowType].map((col) => ({
          ...col,
          boardId: board.id,
        })),
      });

      return project;
    });
  }

  async findAllForUser(userId) {
    return await prisma.project.findMany({
      where: {
        members: {
          some: { userId },
        },
      },
      include: {
        createdBy: {
          select: { id: true, name: true, email: true },
        },
        members: {
          where: { userId },
          select: { role: true, joinedAt: true },
        },
        _count: {
          select: { members: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(projectId) {
    return await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        createdBy: {
          select: { id: true, name: true, email: true },
        },
        members: {
          include: {
            user: {
              select: { id: true, name: true, email: true },
            },
          },
          orderBy: { joinedAt: 'asc' },
        },
        board: {
          select: { id: true },
        },
      },
    });
  }

  async update(projectId, data) {
    return await prisma.project.update({
      where: { id: projectId },
      data,
    });
  }

  async delete(projectId) {
    return await prisma.project.delete({
      where: { id: projectId },
    });
  }

  async findMember(projectId, userId) {
    return await prisma.projectMember.findUnique({
      where: {
        userId_projectId: {
          userId,
          projectId,
        },
      },
    });
  }

  async addMember(projectId, userId, role) {
    return await prisma.projectMember.create({
      data: {
        projectId,
        userId,
        role,
      },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
      },
    });
  }

  async removeMember(projectId, userId) {
    return await prisma.projectMember.delete({
      where: {
        userId_projectId: {
          userId,
          projectId,
        },
      },
    });
  }

  async countManagers(projectId) {
    return await prisma.projectMember.count({
      where: {
        projectId,
        role: ProjectRole.PROJECT_MANAGER,
      },
    });
  }
}

module.exports = new ProjectRepository();
