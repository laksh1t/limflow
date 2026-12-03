const prisma = require('../../config/prisma');

const LIGHTWEIGHT_INCLUDE = {
  createdBy: {
    select: { id: true, name: true, email: true },
  },
  assignee: {
    select: { id: true, name: true, email: true },
  },
  _count: {
    select: { subtasks: true, comments: true },
  },
};

class TaskRepository {
  async findFirstColumn(boardId) {
    return await prisma.column.findFirst({
      where: { boardId },
      orderBy: { position: 'asc' },
    });
  }

  async findColumnById(columnId) {
    return await prisma.column.findUnique({
      where: { id: columnId },
      include: {
        board: { select: { projectId: true } },
      },
    });
  }

  async getMaxPosition(columnId) {
    const agg = await prisma.task.aggregate({
      where: { columnId },
      _max: { position: true },
    });
    return agg._max.position ?? -1;
  }

  async create(data) {
    return await prisma.task.create({
      data,
      include: LIGHTWEIGHT_INCLUDE,
    });
  }

  async findById(taskId) {
    return await prisma.task.findUnique({
      where: { id: taskId },
      include: {
        ...LIGHTWEIGHT_INCLUDE,
        column: {
          select: {
            id: true,
            name: true,
            boardId: true,
            mappedStatus: true,
            board: { select: { projectId: true } },
          },
        },
      },
    });
  }

  async findAllForProject(projectId, { sprintId, assigneeId } = {}) {
    const where = {
      column: {
        board: { projectId },
      },
    };
    if (sprintId !== undefined) where.sprintId = sprintId;
    if (assigneeId !== undefined) where.assigneeId = assigneeId;

    return await prisma.task.findMany({
      where,
      include: LIGHTWEIGHT_INCLUDE,
      orderBy: [{ column: { position: 'asc' } }, { position: 'asc' }],
    });
  }

  async update(taskId, data) {
    return await prisma.task.update({
      where: { id: taskId },
      data,
      include: LIGHTWEIGHT_INCLUDE,
    });
  }

  async delete(taskId) {
    return await prisma.task.delete({
      where: { id: taskId },
    });
  }

  async moveTask(taskId, targetColumnId, newPosition, newStatus) {
    return await prisma.$transaction(async (tx) => {
      const task = await tx.task.findUnique({ where: { id: taskId } });
      if (!task) throw new Error('Task not found during move');

      const oldColumnId = task.columnId;
      const oldPosition = task.position;

      if (oldColumnId === targetColumnId) {
        // Moving within the same column
        if (newPosition > oldPosition) {
          await tx.task.updateMany({
            where: {
              columnId: oldColumnId,
              position: { gt: oldPosition, lte: newPosition },
            },
            data: { position: { decrement: 1 } },
          });
        } else if (newPosition < oldPosition) {
          await tx.task.updateMany({
            where: {
              columnId: oldColumnId,
              position: { gte: newPosition, lt: oldPosition },
            },
            data: { position: { increment: 1 } },
          });
        }
      } else {
        // Moving across different columns
        // 1. Close gap in old column
        await tx.task.updateMany({
          where: {
            columnId: oldColumnId,
            position: { gt: oldPosition },
          },
          data: { position: { decrement: 1 } },
        });

        // 2. Make room in target column
        await tx.task.updateMany({
          where: {
            columnId: targetColumnId,
            position: { gte: newPosition },
          },
          data: { position: { increment: 1 } },
        });
      }

      // Update target task
      return await tx.task.update({
        where: { id: taskId },
        data: {
          columnId: targetColumnId,
          position: newPosition,
          status: newStatus,
        },
        include: LIGHTWEIGHT_INCLUDE,
      });
    });
  }
}

module.exports = new TaskRepository();
