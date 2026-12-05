const { hashPassword, comparePassword } = require('../../../src/utils/hash');

describe('hash utils', () => {
  const plainPassword = 'password123';

  it('hashes a password to a different string', async () => {
    const hashed = await hashPassword(plainPassword);

    expect(typeof hashed).toBe('string');
    expect(hashed).not.toBe(plainPassword);
  });

  it('compares true for the correct password', async () => {
    const hashed = await hashPassword(plainPassword);

    await expect(comparePassword(plainPassword, hashed)).resolves.toBe(true);
  });

  it('compares false for the wrong password', async () => {
    const hashed = await hashPassword(plainPassword);

    await expect(comparePassword('wrong-password', hashed)).resolves.toBe(false);
  });
});
