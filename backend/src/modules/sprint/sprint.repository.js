const prisma = require('../../config/prisma');
const SprintStatus = require('../../enums/SprintStatus');
const TaskStatus = require('../../enums/TaskStatus');

class SprintRepository {
  async findActiveByProjectId(projectId) {
    return await prisma.sprint.findFirst({
      where: {
        projectId,
        status: SprintStatus.ACTIVE,
      },
    });
  }

  async findAllForProject(projectId) {
    return await prisma.sprint.findMany({
      where: { projectId },
      include: {
        _count: { select: { tasks: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(sprintId) {
    return await prisma.sprint.findUnique({
      where: { id: sprintId },
      include: {
        _count: { select: { tasks: true } },
        tasks: {
          select: { id: true, status: true, title: true },
        },
      },
    });
  }

  async findBacklogColumn(boardId) {
    return await prisma.column.findFirst({
      where: {
        boardId,
        mappedStatus: TaskStatus.BACKLOG,
      },
    });
  }

  async create(projectId, data) {
    return await prisma.sprint.create({
      data: {
        ...data,
        projectId,
      },
      include: {
        _count: { select: { tasks: true } },
      },
    });
  }

  async update(sprintId, data) {
    return await prisma.sprint.update({
      where: { id: sprintId },
      data,
      include: {
        _count: { select: { tasks: true } },
      },
    });
  }

  async delete(sprintId) {
    return await prisma.sprint.delete({
      where: { id: sprintId },
    });
  }

  async completeSprint(sprintId, backlogColumn, unfinishedTaskIds) {
    return await prisma.$transaction(async (tx) => {
      // 1. Mark sprint COMPLETED
      const updatedSprint = await tx.sprint.update({
        where: { id: sprintId },
        data: { status: SprintStatus.COMPLETED },
        include: {
          _count: { select: { tasks: true } },
        },
      });

      // 2. Move unfinished tasks to Backlog column if required
      if (unfinishedTaskIds && unfinishedTaskIds.length > 0 && backlogColumn) {
        const agg = await tx.task.aggregate({
          where: { columnId: backlogColumn.id },
          _max: { position: true },
        });
        let currentPos = (agg._max.position ?? -1) + 1;

        for (const taskId of unfinishedTaskIds) {
          await tx.task.update({
            where: { id: taskId },
            data: {
              sprintId: null,
              columnId: backlogColumn.id,
              status: backlogColumn.mappedStatus,
              position: currentPos++,
            },
          });
        }
      }

      return updatedSprint;
    });
  }
}

module.exports = new SprintRepository();
