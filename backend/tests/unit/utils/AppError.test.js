const AppError = require('../../../src/utils/AppError');

describe('AppError', () => {
  test.each([
    [400, 'fail'],
    [401, 'fail'],
    [404, 'fail'],
    [500, 'error'],
  ])('sets statusCode %i and status %s', (statusCode, expectedStatus) => {
    const error = new AppError('Something went wrong', statusCode);

    expect(error).toBeInstanceOf(Error);
    expect(error.message).toBe('Something went wrong');
    expect(error.statusCode).toBe(statusCode);
    expect(error.status).toBe(expectedStatus);
    expect(error.isOperational).toBe(true);
    expect(error.stack).toBeDefined();
  });

  it('defaults to statusCode 500 and status error', () => {
    const error = new AppError('Default error');

    expect(error.statusCode).toBe(500);
    expect(error.status).toBe('error');
  });
});
