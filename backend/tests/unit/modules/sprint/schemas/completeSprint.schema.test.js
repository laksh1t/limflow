const completeSprintSchema = require('../../../../../src/modules/sprint/schemas/completeSprint.schema');

describe('completeSprintSchema', () => {
  it('defaults moveIncompleteTasks to false when omitted', () => {
    const result = completeSprintSchema.safeParse({});

    expect(result.success).toBe(true);
    expect(result.data).toEqual({ moveIncompleteTasks: false });
  });

  test.each([true, false])('accepts moveIncompleteTasks=%p', (value) => {
    const result = completeSprintSchema.safeParse({ moveIncompleteTasks: value });

    expect(result.success).toBe(true);
    expect(result.data.moveIncompleteTasks).toBe(value);
  });

  test.each([
    ['string value', { moveIncompleteTasks: 'true' }],
    ['number value', { moveIncompleteTasks: 1 }],
  ])('rejects %s', (_label, payload) => {
    const result = completeSprintSchema.safeParse(payload);

    expect(result.success).toBe(false);
    expect(result.error.issues[0].path.join('.')).toBe('moveIncompleteTasks');
  });
});
