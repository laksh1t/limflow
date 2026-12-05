const jwt = require('jsonwebtoken');
const env = require('../../../src/config/env');
const { signToken, verifyToken } = require('../../../src/utils/jwt');

describe('jwt utils', () => {
  const payload = { id: 'user-1', email: 'user@example.com' };

  it('signs and verifies a token round-trip', () => {
    const token = signToken(payload);
    const decoded = verifyToken(token);

    expect(decoded.id).toBe(payload.id);
    expect(decoded.email).toBe(payload.email);
    expect(decoded.iat).toEqual(expect.any(Number));
    expect(decoded.exp).toEqual(expect.any(Number));
  });

  it('throws for a tampered token', () => {
    const token = signToken(payload);
    const replacement = token.endsWith('a') ? 'b' : 'a';
    const tampered = `${token.slice(0, -1)}${replacement}`;

    expect(() => verifyToken(tampered)).toThrow();
  });

  it('throws for a token signed with the wrong secret', () => {
    const token = jwt.sign(payload, 'wrong-secret');

    expect(() => verifyToken(token)).toThrow();
  });

  it('throws for an expired token', () => {
    const token = jwt.sign(payload, env.jwtSecret, { expiresIn: '-1s' });

    expect(() => verifyToken(token)).toThrow(/expired/i);
  });
});
