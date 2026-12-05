const geminiService = require('../../../services/gemini.service');
const aiRepository = require('../ai.repository');
const buildScopePrompt = require('../prompts/scope.prompt');
const { validateAIResponse } = require('../schemas/aiResponse.schemas');
const AISuggestionType = require('../../../enums/AISuggestionType');
const { loadProjectContext } = require('./aiContext.service');

class ScopeService {
  async generate(project, user, promptInput, brief, model = 'gemini-2.5-flash') {
    const { requirements: approvedRequirements } = await loadProjectContext(project);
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
    return await aiRepository.applyWithLock(suggestion.id, async () => {
      return { applied: true, details: data };
    });
  }
}

module.exports = new ScopeService();
