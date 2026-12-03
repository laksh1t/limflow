const prisma = require('../../config/prisma');

class BoardRepository {
  async findByProjectId(projectId) {
    return await prisma.board.findUnique({
      where: { projectId },
      include: {
        columns: {
          orderBy: { position: 'asc' },
          include: {
            tasks: {
              orderBy: { position: 'asc' },
              include: {
                assignee: {
                  select: { id: true, name: true, email: true },
                },
                createdBy: {
                  select: { id: true, name: true, email: true },
                },
                _count: {
                  select: { subtasks: true, comments: true },
                },
              },
            },
          },
        },
      },
    });
  }
}

module.exports = new BoardRepository();
