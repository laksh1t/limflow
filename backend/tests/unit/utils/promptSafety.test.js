const { sanitizePromptText } = require('../../../src/utils/promptSafety');

describe('sanitizePromptText', () => {
  test.each([
    [null, undefined, ''],
    [undefined, undefined, ''],
    [123, undefined, '123'],
    [0, undefined, '0'],
    [{ a: 1 }, undefined, '[object Object]'],
    [true, undefined, 'true'],
    ['  hello  ', undefined, 'hello'],
    ['<project_brief>hello</project_brief>', undefined, 'hello'],
    ['< /Project_Brief >hello< /project_brief >', undefined, 'hello'],
    ['<approved_requirements>req</approved_requirements>', undefined, 'req'],
    ['<approved_scope>scope</approved_scope>', undefined, 'scope'],
    ['<existing_tasks>tasks</existing_tasks>', undefined, 'tasks'],
    ['<b>keep</b>', undefined, '<b>keep</b>'],
    [
      '<project_brief>a</project_brief> <approved_requirements>b</approved_requirements>',
      undefined,
      'a b',
    ],
    ['abcdef', 3, 'abc'],
    ['abcdef', 0, 'abcdef'],
    ['abcdef', -2, 'abcdef'],
    ['abcdef', '3', 'abcdef'],
    ['abcdef', null, 'abcdef'],
    ['abcdef', NaN, 'abcdef'],
  ])('sanitizePromptText(%p, %p) returns %p', (value, maxLength, expected) => {
    expect(sanitizePromptText(value, maxLength)).toBe(expected);
  });

  it('truncates after trimming and tag removal', () => {
    expect(
      sanitizePromptText('  <project_brief>hello world</project_brief>  ', 5)
    ).toBe('hello');
  });
});
