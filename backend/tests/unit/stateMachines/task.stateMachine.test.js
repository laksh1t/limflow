const TaskStatus = require('../../../src/enums/TaskStatus');
const { canMove } = require('../../../src/stateMachines/task.stateMachine');

const ALL_STATUSES = Object.values(TaskStatus);

const EXPECTED_TRANSITIONS = {
  [TaskStatus.BACKLOG]: [TaskStatus.TODO],
  [TaskStatus.TODO]: [TaskStatus.IN_PROGRESS],
  [TaskStatus.IN_PROGRESS]: [TaskStatus.IN_REVIEW, TaskStatus.TODO],
  [TaskStatus.IN_REVIEW]: [TaskStatus.DONE, TaskStatus.IN_PROGRESS],
  [TaskStatus.DONE]: [],
};

describe('task.stateMachine canMove', () => {
  describe.each(ALL_STATUSES)('from %s', (fromStatus) => {
    test.each(ALL_STATUSES)('to %s', (toStatus) => {
      expect(canMove(fromStatus, toStatus)).toBe(
        EXPECTED_TRANSITIONS[fromStatus].includes(toStatus)
      );
    });
  });

  test.each([undefined, null, 'UNKNOWN'])(
    'unknown from-status %p returns false without throwing',
    (fromStatus) => {
      expect(() => canMove(fromStatus, TaskStatus.TODO)).not.toThrow();
      expect(canMove(fromStatus, TaskStatus.TODO)).toBe(false);
    }
  );

  test.each(ALL_STATUSES)('unknown to-status from %s returns false', (fromStatus) => {
    expect(canMove(fromStatus, 'UNKNOWN')).toBe(false);
  });

  test.each([TaskStatus.DONE])('terminal state %s allows no transitions', (terminal) => {
    for (const toStatus of ALL_STATUSES) {
      expect(canMove(terminal, toStatus)).toBe(false);
    }
  });
});
