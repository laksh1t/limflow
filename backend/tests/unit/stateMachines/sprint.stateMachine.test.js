const SprintStatus = require('../../../src/enums/SprintStatus');
const { canTransitionSprint } = require('../../../src/stateMachines/sprint.stateMachine');

const ALL_STATUSES = Object.values(SprintStatus);

const EXPECTED_TRANSITIONS = {
  [SprintStatus.PLANNED]: [SprintStatus.ACTIVE],
  [SprintStatus.ACTIVE]: [SprintStatus.COMPLETED],
  [SprintStatus.COMPLETED]: [],
};

describe('sprint.stateMachine canTransitionSprint', () => {
  describe.each(ALL_STATUSES)('from %s', (fromStatus) => {
    test.each(ALL_STATUSES)('to %s', (toStatus) => {
      expect(canTransitionSprint(fromStatus, toStatus)).toBe(
        EXPECTED_TRANSITIONS[fromStatus].includes(toStatus)
      );
    });
  });

  test.each([undefined, null, 'UNKNOWN'])(
    'unknown from-status %p returns false without throwing',
    (fromStatus) => {
      expect(() => canTransitionSprint(fromStatus, SprintStatus.ACTIVE)).not.toThrow();
      expect(canTransitionSprint(fromStatus, SprintStatus.ACTIVE)).toBe(false);
    }
  );

  test.each(ALL_STATUSES)('unknown to-status from %s returns false', (fromStatus) => {
    expect(canTransitionSprint(fromStatus, 'UNKNOWN')).toBe(false);
  });

  test.each([SprintStatus.COMPLETED])(
    'terminal state %s allows no transitions',
    (terminal) => {
      for (const toStatus of ALL_STATUSES) {
        expect(canTransitionSprint(terminal, toStatus)).toBe(false);
      }
    }
  );
});
