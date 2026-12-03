const geminiService = require('../../../services/gemini.service');
const aiRepository = require('../ai.repository');
const buildRequirementPrompt = require('../prompts/requirement.prompt');
const { validateAIResponse } = require('../schemas/aiResponse.schemas');
const AISuggestionType = require('../../../enums/AISuggestionType');

class RequirementService {
  async generate(project, user, promptInput, brief, model = 'gemini-2.5-flash') {
    const prompt = buildRequirementPrompt(project, brief, promptInput);
    
    let rawResponse;
    if (process.env.MOCK_GEMINI === 'true' || process.env.NODE_ENV === 'test') {
      rawResponse = JSON.stringify({
        summary: 'Mock requirements generated',
        functionalRequirements: ['User authentication', 'Task management UI'],
        nonFunctionalRequirements: ['99.9% uptime', 'Sub-200ms latency'],
        assumptions: ['Mock assumption: per-user data requires login', 'Mock assumption: no real-time sync needed for V1'],
      });
    } else {
      rawResponse = await geminiService.generateText(prompt, { model });
    }

    const validatedJsonString = validateAIResponse(AISuggestionType.REQUIREMENTS, rawResponse);

    return await aiRepository.create(
      project.id,
      user.id,
      AISuggestionType.REQUIREMENTS,
      model,
      prompt,
      validatedJsonString
    );
  }

  async apply(project, suggestion) {
    const data = JSON.parse(suggestion.response);
    return await aiRepository.applyWithLock(suggestion.id, async (tx) => {
      const appendedDesc = `${project.description || ''}\n\n[AI Requirements Summary]: ${data.summary}\nFunctional: ${data.functionalRequirements.join(', ')}`.trim();
      await tx.project.update({
        where: { id: project.id },
        data: { description: appendedDesc },
      });
      return { applied: true, details: data };
    });
  }
}

module.exports = new RequirementService();
