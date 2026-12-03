const geminiService = require('../../../services/gemini.service');
const aiRepository = require('../ai.repository');
const prisma = require('../../../config/prisma');
const buildPriorityPrompt = require('../prompts/priority.prompt');
const { validateAIResponse } = require('../schemas/aiResponse.schemas');
const AISuggestionType = require('../../../enums/AISuggestionType');

class PriorityService {
  async generate(project, user, promptInput, model = 'gemini-2.5-flash') {
    const tasks = await prisma.task.findMany({
      where: { column: { board: { projectId: project.id } } },
      select: { id: true, title: true, priority: true },
    });

    const prompt = buildPriorityPrompt(project, tasks, promptInput);
    
    let rawResponse;
    if (process.env.MOCK_GEMINI === 'true' || process.env.NODE_ENV === 'test') {
      const firstTask = tasks[0];
      rawResponse = JSON.stringify({
        summary: 'Mock priority adjustments generated',
        recommendations: firstTask ? [
          { taskId: firstTask.id, recommendedPriority: 'CRITICAL', reason: 'Found core blocker dependency' }
        ] : [],
      });
    } else {
      rawResponse = await geminiService.generateText(prompt, { model });
    }

    const validatedJsonString = validateAIResponse(AISuggestionType.PRIORITY, rawResponse);

    return await aiRepository.create(
      project.id,
      user.id,
      AISuggestionType.PRIORITY,
      model,
      prompt,
      validatedJsonString
    );
  }

  async apply(project, suggestion) {
    const data = JSON.parse(suggestion.response);
    return await aiRepository.applyWithLock(suggestion.id, async (tx) => {
      let updatedCount = 0;
      for (const rec of data.recommendations) {
        if (rec.taskId) {
          await tx.task.updateMany({
            where: {
              id: rec.taskId,
              column: { board: { projectId: project.id } },
            },
            data: { priority: rec.recommendedPriority },
          });
          updatedCount++;
        }
      }
      return { applied: true, updatedCount, details: data };
    });
  }
}

module.exports = new PriorityService();
