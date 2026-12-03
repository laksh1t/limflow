const prisma = require('../../config/prisma');

const AUTHOR_SELECT = {
  select: { id: true, name: true, email: true },
};

class CommentRepository {
  async findAllForTask(taskId) {
    return await prisma.comment.findMany({
      where: { taskId },
      include: { author: AUTHOR_SELECT },
      orderBy: { createdAt: 'asc' },
    });
  }

  async create(taskId, authorId, content) {
    return await prisma.comment.create({
      data: {
        taskId,
        authorId,
        content,
      },
      include: { author: AUTHOR_SELECT },
    });
  }

  async findById(commentId) {
    return await prisma.comment.findUnique({
      where: { id: commentId },
      include: {
        task: {
          select: {
            id: true,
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

  async delete(commentId) {
    return await prisma.comment.delete({
      where: { id: commentId },
    });
  }
}

module.exports = new CommentRepository();
