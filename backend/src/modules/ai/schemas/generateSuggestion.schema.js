const { z } = require('zod');
const AISuggestionType = require('../../../enums/AISuggestionType');
const briefSchema = require('./brief.schema');

const generateSuggestionSchema = z.object({
  type: z.nativeEnum(AISuggestionType, {
    required_error: 'Suggestion type is required',
  }),
  promptInput: z.string().max(1000, 'Additional prompt input cannot exceed 1000 characters').optional(),
  brief: briefSchema.optional(),
});

module.exports = generateSuggestionSchema;
