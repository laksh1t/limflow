const aiRepository = require('../ai.repository');
const briefSchema = require('../schemas/brief.schema');
const AISuggestionType = require('../../../enums/AISuggestionType');
const AISuggestionStatus = require('../../../enums/AISuggestionStatus');

const APPROVED_OR_APPLIED = [AISuggestionStatus.APPROVED, AISuggestionStatus.APPLIED];

function parseBrief(project) {
  if (!project || !project.brief) {
    return null;
  }

  const parsed = briefSchema.safeParse(project.brief);
  return parsed.success ? parsed.data : null;
}

function parseSuggestionResponse(suggestion) {
  if (!suggestion || !suggestion.response) {
    return null;
  }

  try {
    return JSON.parse(suggestion.response);
  } catch (err) {
    return null;
  }
}

async function loadProjectContext(project) {
  const [requirementsSuggestion, scopeSuggestion] = await Promise.all([
    aiRepository.findLatestByTypeAndStatuses(
      project.id,
      AISuggestionType.REQUIREMENTS,
      APPROVED_OR_APPLIED
    ),
    aiRepository.findLatestByTypeAndStatuses(
      project.id,
      AISuggestionType.SCOPE,
      APPROVED_OR_APPLIED
    ),
  ]);

  return {
    brief: parseBrief(project),
    requirements: parseSuggestionResponse(requirementsSuggestion),
    scope: parseSuggestionResponse(scopeSuggestion),
  };
}

module.exports = { loadProjectContext };
