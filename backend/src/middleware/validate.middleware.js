const AppError = require('../utils/AppError');

const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const issues = result.error.issues || result.error.errors || [];
    const errorMessage = issues.map((e) => `${e.path.join('.') || 'field'}: ${e.message}`).join(', ');
    return next(new AppError(errorMessage, 400));
  }
  req.body = result.data;
  next();
};

module.exports = validate;
