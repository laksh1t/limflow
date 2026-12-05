const TAG_PATTERN = /<\s*\/?\s*(?:project_brief|approved_requirements|approved_scope|existing_tasks)\s*>/gi;

function sanitizePromptText(value, maxLength) {
  if (value === undefined || value === null) {
    return '';
  }

  let text = String(value).replace(TAG_PATTERN, '').trim();

  if (typeof maxLength === 'number' && maxLength > 0 && text.length > maxLength) {
    text = text.slice(0, maxLength);
  }

  return text;
}

module.exports = { sanitizePromptText };
