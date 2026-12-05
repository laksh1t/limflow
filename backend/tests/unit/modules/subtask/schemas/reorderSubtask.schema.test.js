const reorderSubtaskSchema = require('../../../../../src/modules/subtask/schemas/reorderSubtask.schema');

describe('reorderSubtaskSchema', () => {
  test.each([0, 1, 10])('accepts position %i', (position) => {
    const result = reorderSubtaskSchema.safeParse({ position });

    expect(result.success).toBe(true);
    expect(result.data).toEqual({ position });
  });

  test.each([
    ['missing position', {}],
    ['negative position', { position: -1 }],
    ['non-integer position', { position: 1.5 }],
    ['string position', { position: '1' }],
    ['null position', { position: null }],
  ])('rejects %s', (_label, payload) => {
    const result = reorderSubtaskSchema.safeParse(payload);

    expect(result.success).toBe(false);
    expect(result.error.issues[0].path.join('.')).toBe('position');
  });
});
