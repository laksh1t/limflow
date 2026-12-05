const geminiService = require('../../../services/gemini.service');
const aiRepository = require('../ai.repository');
const prisma = require('../../../config/prisma');
const buildTaskBreakdownPrompt = require('../prompts/taskBreakdown.prompt');
const { validateAIResponse, applyTaskBreakdownSchema } = require('../schemas/aiResponse.schemas');
const AISuggestionType = require('../../../enums/AISuggestionType');
const TaskStatus = require('../../../enums/TaskStatus');
const AppError = require('../../../utils/AppError');
const { loadProjectContext } = require('./aiContext.service');

class TaskBreakdownService {
  async generate(project, user, promptInput, model = 'gemini-2.5-flash') {
    const [context, existingTasks] = await Promise.all([
      loadProjectContext(project),
      prisma.task.findMany({
        where: { column: { board: { projectId: project.id } } },
        select: { title: true, status: true },
        orderBy: { createdAt: 'desc' },
        take: 100,
      }),
    ]);

    const prompt = buildTaskBreakdownPrompt(
      project,
      { ...context, tasks: existingTasks },
      promptInput
    );

    let rawResponse;
    if (process.env.MOCK_GEMINI === 'true' || process.env.NODE_ENV === 'test') {
      rawResponse = JSON.stringify({
        summary: 'Mock task breakdown generated',
        tasks: [
          { title: 'Setup database schema', description: 'Create Prisma models', priority: 'HIGH' },
          { title: 'Implement RBAC middleware', description: 'Check roles', priority: 'CRITICAL' },
        ],
      });
    } else {
      rawResponse = await geminiService.generateText(prompt, { model });
    }

    const validatedJsonString = validateAIResponse(AISuggestionType.TASK_BREAKDOWN, rawResponse);

    return await aiRepository.create(
      project.id,
      user.id,
      AISuggestionType.TASK_BREAKDOWN,
      model,
      prompt,
      validatedJsonString
    );
  }

  async apply(project, suggestion, user, applyData) {
    const { tasks } = applyTaskBreakdownSchema.parse(applyData);

    const targetStatus = project.workflowType === 'SCRUM' ? TaskStatus.BACKLOG : TaskStatus.TODO;

    const targetColumn = await prisma.column.findFirst({
      where: { boardId: project.board.id, mappedStatus: targetStatus },
      orderBy: { position: 'asc' },
    });
    if (!targetColumn) {
      throw new AppError(`No ${targetStatus} column found on this project's board`, 500);
    }

    return await aiRepository.applyWithLock(suggestion.id, async (tx) => {
      const agg = await tx.task.aggregate({
        where: { columnId: targetColumn.id },
        _max: { position: true },
      });
      let nextPos = (agg._max.position ?? -1) + 1;

      const createdTasks = [];
      for (const t of tasks) {
        const task = await tx.task.create({
          data: {
            title: t.title,
            description: t.description || '',
            priority: t.priority,
            position: nextPos++,
            columnId: targetColumn.id,
            status: targetColumn.mappedStatus,
            createdById: user.id,
          },
        });
        createdTasks.push(task);
      }

      return { applied: true, createdCount: createdTasks.length, tasks: createdTasks };
    });
  }
}

module.exports = new TaskBreakdownService();
