const prisma = require('../../config/prisma');

class SubtaskRepository {
  async getMaxPosition(taskId) {
    const agg = await prisma.subtask.aggregate({
      where: { taskId },
      _max: { position: true },
    });
    return agg._max.position ?? -1;
  }

  async create(taskId, title, position) {
    return await prisma.subtask.create({
      data: {
        taskId,
        title,
        position,
      },
    });
  }

  async findById(subtaskId) {
    return await prisma.subtask.findUnique({
      where: { id: subtaskId },
      include: {
        task: {
          select: {
            id: true,
            assigneeId: true,
            column: {
              select: {
                board: {
                  select: { projectId: true },
                },
              },
            },
          },
        },
      },
    });
  }

  async findAllForTask(taskId) {
    return await prisma.subtask.findMany({
      where: { taskId },
      orderBy: { position: 'asc' },
    });
  }

  async update(subtaskId, data) {
    return await prisma.subtask.update({
      where: { id: subtaskId },
      data,
    });
  }

  async delete(subtaskId) {
    return await prisma.subtask.delete({
      where: { id: subtaskId },
    });
  }

  async reorder(taskId, subtaskId, oldPosition, newPosition) {
    return await prisma.$transaction(async (tx) => {
      if (newPosition > oldPosition) {
        await tx.subtask.updateMany({
          where: {
            taskId,
            position: { gt: oldPosition, lte: newPosition },
          },
          data: { position: { decrement: 1 } },
        });
      } else if (newPosition < oldPosition) {
        await tx.subtask.updateMany({
          where: {
            taskId,
            position: { gte: newPosition, lt: oldPosition },
          },
          data: { position: { increment: 1 } },
        });
      }

      return await tx.subtask.update({
        where: { id: subtaskId },
        data: { position: newPosition },
      });
    });
  }
}

module.exports = new SubtaskRepository();
