const AISuggestionStatus = require('../enums/AISuggestionStatus');

const AI_SUGGESTION_TRANSITIONS = {
  [AISuggestionStatus.PENDING]:  [AISuggestionStatus.APPROVED, AISuggestionStatus.REJECTED],
  [AISuggestionStatus.APPROVED]: [AISuggestionStatus.APPLIED],
  [AISuggestionStatus.REJECTED]: [],
  [AISuggestionStatus.APPLIED]:  [],
};

function canTransitionAISuggestion(fromStatus, toStatus) {
  return AI_SUGGESTION_TRANSITIONS[fromStatus]?.includes(toStatus) ?? false;
}

module.exports = {
  canTransitionAISuggestion,
  AI_SUGGESTION_TRANSITIONS,
};
