const registerSchema = require('../../../../../src/modules/auth/schemas/register.schema');

describe('registerSchema', () => {
  it('accepts a valid payload and trims/lowercases fields', () => {
    const result = registerSchema.safeParse({
      name: ' Alice ',
      email: 'User@Example.COM',
      password: '12345678',
    });

    expect(result.success).toBe(true);
    expect(result.data).toEqual({
      name: 'Alice',
      email: 'user@example.com',
      password: '12345678',
    });
  });

  it('strips unknown keys', () => {
    const result = registerSchema.safeParse({
      name: 'Alice',
      email: 'user@example.com',
      password: '12345678',
      extra: 'stripped',
    });

    expect(result.success).toBe(true);
    expect(result.data).toEqual({
      name: 'Alice',
      email: 'user@example.com',
      password: '12345678',
    });
  });

  test.each([
    ['missing name', { email: 'user@example.com', password: '12345678' }, 'name'],
    ['name too short', { name: 'A', email: 'user@example.com', password: '12345678' }, 'name'],
    ['name too long', { name: 'a'.repeat(51), email: 'user@example.com', password: '12345678' }, 'name'],
    ['missing email', { name: 'Alice', password: '12345678' }, 'email'],
    ['invalid email', { name: 'Alice', email: 'bad', password: '12345678' }, 'email'],
    ['missing password', { name: 'Alice', email: 'user@example.com' }, 'password'],
    ['password too short', { name: 'Alice', email: 'user@example.com', password: 'short' }, 'password'],
    ['password too long', { name: 'Alice', email: 'user@example.com', password: 'a'.repeat(101) }, 'password'],
    ['wrong name type', { name: 123, email: 'user@example.com', password: '12345678' }, 'name'],
    ['wrong password type', { name: 'Alice', email: 'user@example.com', password: 123 }, 'password'],
  ])('rejects %s', (_label, payload, expectedPath) => {
    const result = registerSchema.safeParse(payload);

    expect(result.success).toBe(false);
    expect(
      result.error.issues.some((issue) => issue.path.join('.') === expectedPath)
    ).toBe(true);
  });

  test.failing(
    'BUG: rejects a whitespace-only name as empty (register.schema.js:5-8)',
    () => {
      const result = registerSchema.safeParse({
        name: '  ',
        email: 'user@example.com',
        password: '12345678',
      });

      expect(result.success).toBe(false);
    }
  );

  test.failing(
    'BUG: accepts and trims an email padded with whitespace (register.schema.js:9-13)',
    () => {
      const result = registerSchema.safeParse({
        name: 'Alice',
        email: ' user@example.com ',
        password: '12345678',
      });

      expect(result.success).toBe(true);
      expect(result.data.email).toBe('user@example.com');
    }
  );
});
