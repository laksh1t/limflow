const geminiService = require('../../../services/gemini.service');
const aiRepository = require('../ai.repository');
const buildScopePrompt = require('../prompts/scope.prompt');
const { validateAIResponse } = require('../schemas/aiResponse.schemas');
const AISuggestionType = require('../../../enums/AISuggestionType');
const AISuggestionStatus = require('../../../enums/AISuggestionStatus');

class ScopeService {
  async generate(project, user, promptInput, brief, model = 'gemini-2.5-flash') {
    const approvedRequirements = await aiRepository.findLatestByTypeAndStatuses(
      project.id,
      AISuggestionType.REQUIREMENTS,
      [AISuggestionStatus.APPROVED, AISuggestionStatus.APPLIED]
    );
    const prompt = buildScopePrompt(project, brief, promptInput, approvedRequirements);
    
    let rawResponse;
    if (process.env.MOCK_GEMINI === 'true' || process.env.NODE_ENV === 'test') {
      rawResponse = JSON.stringify({
        summary: 'Mock scope generated',
        inScope: ['Core Kanban board', 'RBAC middleware'],
        outOfScope: ['Real-time video chat', 'Billing integration'],
        recommendedMilestones: ['M1: MVP release', 'M2: Polish'],
      });
    } else {
      rawResponse = await geminiService.generateText(prompt, { model });
    }

    const validatedJsonString = validateAIResponse(AISuggestionType.SCOPE, rawResponse);

    return await aiRepository.create(
      project.id,
      user.id,
      AISuggestionType.SCOPE,
      model,
      prompt,
      validatedJsonString
    );
  }

  async apply(project, suggestion) {
    const data = JSON.parse(suggestion.response);
    return await aiRepository.applyWithLock(suggestion.id, async (tx) => {
      const appendedDesc = `${project.description || ''}\n\n[AI Scope Definition]: ${data.summary}\nIn-Scope: ${data.inScope.join(', ')}`.trim();
      await tx.project.update({
        where: { id: project.id },
        data: { description: appendedDesc },
      });
      return { applied: true, details: data };
    });
  }
}

module.exports = new ScopeService();
