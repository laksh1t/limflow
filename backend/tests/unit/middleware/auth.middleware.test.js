const path = require('path');
const jwt = require('jsonwebtoken');
const env = require('../../../src/config/env');
const { signToken } = require('../../../src/utils/jwt');
const {
  createMockReq,
  createMockRes,
  createMockNext,
} = require('../helpers/mockHttp');

const AUTH_REPOSITORY_PATH = path.resolve(
  __dirname,
  '../../../src/modules/auth/auth.repository'
);
const AUTH_MIDDLEWARE_PATH = path.resolve(
  __dirname,
  '../../../src/middleware/auth.middleware'
);

function loadAuthMiddleware() {
  let authenticate;
  let authRepository;

  jest.isolateModules(() => {
    jest.doMock(AUTH_REPOSITORY_PATH, () => ({
      findById: jest.fn(),
    }));
    authRepository = require(AUTH_REPOSITORY_PATH);
    authenticate = require(AUTH_MIDDLEWARE_PATH);
  });

  return { authenticate, authRepository };
}

function requestWithAuthorization(authorization) {
  return createMockReq({
    headers: authorization === undefined ? {} : { authorization },
  });
}

describe('auth.middleware', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  test.each([
    ['missing header', undefined],
    ['non-Bearer header', 'Token abc'],
    ['invalid token', 'Bearer not-a-valid-token'],
  ])('%s returns 401', async (_label, authorization) => {
    const { authenticate } = loadAuthMiddleware();
    const next = createMockNext();

    await authenticate(
      requestWithAuthorization(authorization),
      createMockRes(),
      next
    );

    const error = next.mock.calls[0][0];
    expect(error.constructor.name).toBe('AppError');
    expect(error.statusCode).toBe(401);
  });

  it('returns 401 for an expired token', async () => {
    const { authenticate } = loadAuthMiddleware();
    const token = jwt.sign({ id: 'user-1' }, env.jwtSecret, { expiresIn: '-1s' });
    const next = createMockNext();

    await authenticate(
      requestWithAuthorization(`Bearer ${token}`),
      createMockRes(),
      next
    );

    const error = next.mock.calls[0][0];
    expect(error.constructor.name).toBe('AppError');
    expect(error.statusCode).toBe(401);
    expect(error.message).toMatch(/invalid or expired token/i);
  });

  it('returns 401 when the token is valid but the user no longer exists', async () => {
    const { authenticate, authRepository } = loadAuthMiddleware();
    authRepository.findById.mockResolvedValue(null);
    const token = signToken({ id: 'user-1' });
    const next = createMockNext();

    await authenticate(
      requestWithAuthorization(`Bearer ${token}`),
      createMockRes(),
      next
    );

    expect(authRepository.findById).toHaveBeenCalledWith('user-1');
    const error = next.mock.calls[0][0];
    expect(error.constructor.name).toBe('AppError');
    expect(error.statusCode).toBe(401);
  });

  it('sets req.user and calls next for a valid token', async () => {
    const { authenticate, authRepository } = loadAuthMiddleware();
    const user = { id: 'user-1', email: 'user@example.com' };
    authRepository.findById.mockResolvedValue(user);
    const token = signToken({ id: 'user-1' });
    const req = requestWithAuthorization(`Bearer ${token}`);
    const next = createMockNext();

    await authenticate(req, createMockRes(), next);

    expect(req.user).toBe(user);
    expect(next).toHaveBeenCalledWith();
  });

  it('caches user lookups and refreshes after 60 seconds', async () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2025-01-01T00:00:00.000Z'));

    const { authenticate, authRepository } = loadAuthMiddleware();
    const user = { id: 'user-1' };
    authRepository.findById.mockResolvedValue(user);
    const token = signToken({ id: 'user-1' });
    const authorization = `Bearer ${token}`;

    await authenticate(requestWithAuthorization(authorization), createMockRes(), createMockNext());
    await authenticate(requestWithAuthorization(authorization), createMockRes(), createMockNext());

    expect(authRepository.findById).toHaveBeenCalledTimes(1);

    jest.setSystemTime(new Date('2025-01-01T00:01:01.000Z'));

    await authenticate(requestWithAuthorization(authorization), createMockRes(), createMockNext());

    expect(authRepository.findById).toHaveBeenCalledTimes(2);
  });
});
