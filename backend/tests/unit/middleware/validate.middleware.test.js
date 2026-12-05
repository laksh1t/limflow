const validate = require('../../../src/middleware/validate.middleware');
const AppError = require('../../../src/utils/AppError');
const createProjectSchema = require('../../../src/modules/project/schemas/createProject.schema');
const addMemberSchema = require('../../../src/modules/project/schemas/addMember.schema');
const registerSchema = require('../../../src/modules/auth/schemas/register.schema');
const {
  createMockReq,
  createMockRes,
  createMockNext,
} = require('../helpers/mockHttp');

describe('validate.middleware', () => {
  it('replaces req.body with parsed data and calls next with no args', () => {
    const req = createMockReq({
      body: {
        name: '  Project  ',
        projectType: 'COLLEGE',
        workflowType: 'SCRUM',
        unknownKey: 'stripped',
      },
    });
    const next = createMockNext();

    validate(createProjectSchema)(req, createMockRes(), next);

    expect(req.body).toEqual({
      name: 'Project',
      projectType: 'COLLEGE',
      workflowType: 'SCRUM',
    });
    expect(next).toHaveBeenCalledWith();
  });

  it('applies schema defaults to the parsed body', () => {
    const req = createMockReq({ body: { userId: ' user-1 ' } });
    const next = createMockNext();

    validate(addMemberSchema)(req, createMockRes(), next);

    expect(req.body).toEqual({ userId: 'user-1', role: 'TEAM_MEMBER' });
    expect(next).toHaveBeenCalledWith();
  });

  it('passes an AppError 400 with a path: message formatted message', () => {
    const body = { name: 'P', projectType: 'NOPE', workflowType: 'NOPE' };
    const req = createMockReq({ body });
    const next = createMockNext();

    validate(createProjectSchema)(req, createMockRes(), next);

    const expectedMessage = createProjectSchema
      .safeParse(body)
      .error.issues.map((issue) => `${issue.path.join('.') || 'field'}: ${issue.message}`)
      .join(', ');

    const error = next.mock.calls[0][0];
    expect(error).toBeInstanceOf(AppError);
    expect(error.statusCode).toBe(400);
    expect(error.message).toBe(expectedMessage);
    expect(error.message).toContain('name: ');
  });

  it('joins multiple validation errors with a comma and space', () => {
    const body = { name: 'A', email: 'not-an-email', password: 'short' };
    const req = createMockReq({ body });
    const next = createMockNext();

    validate(registerSchema)(req, createMockRes(), next);

    const expectedMessage = registerSchema
      .safeParse(body)
      .error.issues.map((issue) => `${issue.path.join('.') || 'field'}: ${issue.message}`)
      .join(', ');

    const error = next.mock.calls[0][0];
    expect(error).toBeInstanceOf(AppError);
    expect(error.statusCode).toBe(400);
    expect(error.message).toBe(expectedMessage);
    expect(error.message).toContain(', ');
  });
});
