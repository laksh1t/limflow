const SprintStatus = require('../enums/SprintStatus');

const SPRINT_TRANSITIONS = {
  [SprintStatus.PLANNED]:   [SprintStatus.ACTIVE],
  [SprintStatus.ACTIVE]:    [SprintStatus.COMPLETED],
  [SprintStatus.COMPLETED]: [],
};

function canTransitionSprint(fromStatus, toStatus) {
  return SPRINT_TRANSITIONS[fromStatus]?.includes(toStatus) ?? false;
}

module.exports = {
  canTransitionSprint,
  SPRINT_TRANSITIONS,
};
