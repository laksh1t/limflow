const AISuggestionStatus = require('../../../src/enums/AISuggestionStatus');
const {
  canTransitionAISuggestion,
} = require('../../../src/stateMachines/aiSuggestion.stateMachine');

const ALL_STATUSES = Object.values(AISuggestionStatus);

const EXPECTED_TRANSITIONS = {
  [AISuggestionStatus.PENDING]: [
    AISuggestionStatus.APPROVED,
    AISuggestionStatus.REJECTED,
  ],
  [AISuggestionStatus.APPROVED]: [AISuggestionStatus.APPLIED],
  [AISuggestionStatus.REJECTED]: [],
  [AISuggestionStatus.APPLIED]: [],
};

describe('aiSuggestion.stateMachine canTransitionAISuggestion', () => {
  describe.each(ALL_STATUSES)('from %s', (fromStatus) => {
    test.each(ALL_STATUSES)('to %s', (toStatus) => {
      expect(canTransitionAISuggestion(fromStatus, toStatus)).toBe(
        EXPECTED_TRANSITIONS[fromStatus].includes(toStatus)
      );
    });
  });

  test.each([undefined, null, 'UNKNOWN'])(
    'unknown from-status %p returns false without throwing',
    (fromStatus) => {
      expect(() =>
        canTransitionAISuggestion(fromStatus, AISuggestionStatus.APPROVED)
      ).not.toThrow();
      expect(canTransitionAISuggestion(fromStatus, AISuggestionStatus.APPROVED)).toBe(
        false
      );
    }
  );

  test.each(ALL_STATUSES)('unknown to-status from %s returns false', (fromStatus) => {
    expect(canTransitionAISuggestion(fromStatus, 'UNKNOWN')).toBe(false);
  });

  test.each([AISuggestionStatus.REJECTED, AISuggestionStatus.APPLIED])(
    'terminal state %s allows no transitions',
    (terminal) => {
      for (const toStatus of ALL_STATUSES) {
        expect(canTransitionAISuggestion(terminal, toStatus)).toBe(false);
      }
    }
  );
});
