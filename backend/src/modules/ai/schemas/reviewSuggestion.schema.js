const { z } = require('zod');
const AISuggestionStatus = require('../../../enums/AISuggestionStatus');

const reviewSuggestionSchema = z.object({
  status: z.enum([AISuggestionStatus.APPROVED, AISuggestionStatus.REJECTED], {
    required_error: 'Status must be APPROVED or REJECTED',
  }),
});

module.exports = reviewSuggestionSchema;
