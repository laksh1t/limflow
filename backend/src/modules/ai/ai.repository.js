const prisma = require('../../config/prisma');
const AppError = require('../../utils/AppError');

const CREATOR_SELECT = {
  select: { id: true, name: true, email: true },
};

class AIRepository {
  async applyWithLock(suggestionId, workflowFn) {
    return await prisma.$transaction(async (tx) => {
      const rows = await tx.$queryRaw`
        SELECT status FROM "AISuggestion"
        WHERE id = ${suggestionId}
        FOR UPDATE
      `;
      const locked = rows[0];
      if (!locked || locked.status !== 'APPROVED') {
        throw new AppError('Suggestion is no longer in APPROVED state', 409);
      }
      const result = await workflowFn(tx);
      await tx.aISuggestion.update({
        where: { id: suggestionId },
        data: { status: 'APPLIED' },
      });
      return result;
    });
  }
  async create(projectId, createdById, type, model, prompt, response) {
    return await prisma.aISuggestion.create({
      data: {
        projectId,
        createdById,
        type,
        model,
        prompt,
        response,
      },
      include: {
        createdBy: CREATOR_SELECT,
      },
    });
  }

  async findAllForProject(projectId) {
    return await prisma.aISuggestion.findMany({
      where: { projectId },
      include: {
        createdBy: CREATOR_SELECT,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(suggestionId) {
    return await prisma.aISuggestion.findUnique({
      where: { id: suggestionId },
      include: {
        createdBy: CREATOR_SELECT,
      },
    });
  }

  async findLatestByTypeAndStatuses(projectId, type, statuses) {
    return await prisma.aISuggestion.findFirst({
      where: {
        projectId,
        type,
        status: { in: statuses },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(suggestionId, status) {
    return await prisma.aISuggestion.update({
      where: { id: suggestionId },
      data: { status },
      include: {
        createdBy: CREATOR_SELECT,
      },
    });
  }

  async delete(suggestionId) {
    return await prisma.aISuggestion.delete({
      where: { id: suggestionId },
    });
  }
}

module.exports = new AIRepository();
