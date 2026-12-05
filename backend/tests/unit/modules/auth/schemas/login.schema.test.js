const loginSchema = require('../../../../../src/modules/auth/schemas/login.schema');

describe('loginSchema', () => {
  it('accepts a valid payload and lowercases the email', () => {
    const result = loginSchema.safeParse({
      email: 'User@Example.COM',
      password: 'secret',
    });

    expect(result.success).toBe(true);
    expect(result.data).toEqual({
      email: 'user@example.com',
      password: 'secret',
    });
  });

  test.each([
    ['missing email', { password: 'secret' }, 'email'],
    ['missing password', { email: 'user@example.com' }, 'password'],
    ['invalid email', { email: 'not-an-email', password: 'secret' }, 'email'],
    ['empty password', { email: 'user@example.com', password: '' }, 'password'],
    ['wrong email type', { email: 123, password: 'secret' }, 'email'],
    ['wrong password type', { email: 'user@example.com', password: 123 }, 'password'],
  ])('rejects %s', (_label, payload, expectedPath) => {
    const result = loginSchema.safeParse(payload);

    expect(result.success).toBe(false);
    expect(
      result.error.issues.some((issue) => issue.path.join('.') === expectedPath)
    ).toBe(true);
  });

  test.failing(
    'BUG: accepts and trims an email padded with whitespace (login.schema.js:4-8)',
    () => {
      const result = loginSchema.safeParse({
        email: ' user@example.com ',
        password: 'secret',
      });

      expect(result.success).toBe(true);
      expect(result.data.email).toBe('user@example.com');
    }
  );
});
