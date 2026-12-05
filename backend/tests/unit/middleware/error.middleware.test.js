const errorHandler = require('../../../src/middleware/error.middleware');
const AppError = require('../../../src/utils/AppError');
const {
  createMockReq,
  createMockRes,
  createMockNext,
} = require('../helpers/mockHttp');

describe('error.middleware', () => {
  let consoleErrorSpy;

  beforeEach(() => {
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  it('returns the AppError status code and message', () => {
    const error = new AppError('Project not found', 404);
    const res = createMockRes();

    const result = errorHandler(error, createMockReq(), res, createMockNext());

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      error: 'Project not found',
    });
    expect(result).toBe(res);
  });

  it('returns 500 and a generic message for unknown errors', () => {
    const error = new Error('secret database detail');
    error.stack = 'STACK_TRACE_SHOULD_NOT_LEAK';
    const res = createMockRes();

    errorHandler(error, createMockReq(), res, createMockNext());

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      error: 'Internal Server Error',
    });
  });

  it('does not leak the stack trace or original message in the response', () => {
    const error = new Error('secret database detail');
    error.stack = 'STACK_TRACE_SHOULD_NOT_LEAK';
    const res = createMockRes();

    errorHandler(error, createMockReq(), res, createMockNext());

    const payload = res.json.mock.calls[0][0];
    const serialized = JSON.stringify(payload);

    expect(serialized).not.toContain('STACK_TRACE_SHOULD_NOT_LEAK');
    expect(serialized).not.toContain('secret database detail');
    expect(Object.keys(payload).sort()).toEqual(['error', 'success']);
  });
});
