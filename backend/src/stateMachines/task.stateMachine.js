const TaskStatus = require('../enums/TaskStatus');

const TASK_TRANSITIONS = {
  [TaskStatus.BACKLOG]:     [TaskStatus.TODO],
  [TaskStatus.TODO]:        [TaskStatus.IN_PROGRESS],
  [TaskStatus.IN_PROGRESS]: [TaskStatus.IN_REVIEW, TaskStatus.TODO],
  [TaskStatus.IN_REVIEW]:   [TaskStatus.DONE, TaskStatus.IN_PROGRESS],
  [TaskStatus.DONE]:        [],
};

function canMove(fromStatus, toStatus) {
  return TASK_TRANSITIONS[fromStatus]?.includes(toStatus) ?? false;
}

module.exports = {
  canMove,
  TASK_TRANSITIONS,
};
