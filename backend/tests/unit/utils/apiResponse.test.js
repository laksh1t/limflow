const {
  successResponse,
  errorResponse,
} = require('../../../src/utils/apiResponse');
const { createMockRes } = require('../helpers/mockHttp');

describe('apiResponse', () => {
  it('successResponse uses defaults and returns the response object', () => {
    const res = createMockRes();
    const result = successResponse(res, { id: 1 });

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      message: 'Success',
      data: { id: 1 },
    });
    expect(result).toBe(res);
  });

  it('successResponse supports a custom status code and message', () => {
    const res = createMockRes();
    successResponse(res, { id: 1 }, 201, 'Created');

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      message: 'Created',
      data: { id: 1 },
    });
  });

  it('errorResponse uses defaults and returns the response object', () => {
    const res = createMockRes();
    const result = errorResponse(res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      error: 'Error',
    });
    expect(result).toBe(res);
  });

  it('errorResponse supports a custom message and status code', () => {
    const res = createMockRes();
    errorResponse(res, 'Not found', 404);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      error: 'Not found',
    });
  });
});
