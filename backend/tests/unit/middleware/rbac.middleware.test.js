const path = require('path');
const ProjectRole = require('../../../src/enums/ProjectRole');
const {
  createMockReq,
  createMockRes,
  createMockNext,
} = require('../helpers/mockHttp');

const PROJECT_REPOSITORY_PATH = path.resolve(
  __dirname,
  '../../../src/modules/project/project.repository'
);
const RBAC_MIDDLEWARE_PATH = path.resolve(
  __dirname,
  '../../../src/middleware/rbac.middleware'
);

function loadRbacMiddleware() {
  let rbac;
  let projectRepository;

  jest.isolateModules(() => {
    jest.doMock(PROJECT_REPOSITORY_PATH, () => ({
      findMember: jest.fn(),
    }));
    projectRepository = require(PROJECT_REPOSITORY_PATH);
    rbac = require(RBAC_MIDDLEWARE_PATH);
  });

  return { ...rbac, projectRepository };
}

function makeMember(role = ProjectRole.TEAM_MEMBER) {
  return { id: 'member-1', userId: 'user-1', projectId: 'project-1', role };
}

function makeReq(overrides = {}) {
  return createMockReq({
    user: { id: 'user-1' },
    params: { projectId: 'project-1' },
    ...overrides,
  });
}

describe('rbac.middleware requireMember', () => {
  test.each([
    [
      'params',
      { params: { projectId: 'from-params' }, body: { projectId: 'from-body' }, query: { projectId: 'from-query' } },
      'from-params',
    ],
    [
      'body',
      { params: {}, body: { projectId: 'from-body' }, query: { projectId: 'from-query' } },
      'from-body',
    ],
    [
      'query',
      { params: {}, body: {}, query: { projectId: 'from-query' } },
      'from-query',
    ],
  ])('reads projectId from %s with the documented priority', async (_label, reqParts, expectedProjectId) => {
    const { requireMember, projectRepository } = loadRbacMiddleware();
    projectRepository.findMember.mockResolvedValue(makeMember());
    const req = makeReq(reqParts);
    const next = createMockNext();

    await requireMember(req, createMockRes(), next);

    expect(projectRepository.findMember).toHaveBeenCalledWith(expectedProjectId, 'user-1');
    expect(next).toHaveBeenCalledWith();
  });

  it('returns 400 when projectId is missing', async () => {
    const { requireMember, projectRepository } = loadRbacMiddleware();
    const req = makeReq({ params: {}, body: {}, query: {} });
    const next = createMockNext();

    await requireMember(req, createMockRes(), next);

    expect(projectRepository.findMember).not.toHaveBeenCalled();
    const error = next.mock.calls[0][0];
    expect(error.constructor.name).toBe('AppError');
    expect(error.statusCode).toBe(400);
  });

  it('returns 403 when the user is not a member', async () => {
    const { requireMember, projectRepository } = loadRbacMiddleware();
    projectRepository.findMember.mockResolvedValue(null);
    const next = createMockNext();

    await requireMember(makeReq(), createMockRes(), next);

    const error = next.mock.calls[0][0];
    expect(error.constructor.name).toBe('AppError');
    expect(error.statusCode).toBe(403);
  });

  it('sets req.projectMember, req.memberRole and req.projectId for a member', async () => {
    const { requireMember, projectRepository } = loadRbacMiddleware();
    const member = makeMember(ProjectRole.TEAM_LEAD);
    projectRepository.findMember.mockResolvedValue(member);
    const req = makeReq();
    const next = createMockNext();

    await requireMember(req, createMockRes(), next);

    expect(req.projectMember).toBe(member);
    expect(req.memberRole).toBe(ProjectRole.TEAM_LEAD);
    expect(req.projectId).toBe('project-1');
    expect(next).toHaveBeenCalledWith();
  });

  it('serves the second lookup from the cache', async () => {
    const { requireMember, projectRepository } = loadRbacMiddleware();
    projectRepository.findMember.mockResolvedValue(makeMember());

    await requireMember(makeReq(), createMockRes(), createMockNext());
    await requireMember(makeReq(), createMockRes(), createMockNext());

    expect(projectRepository.findMember).toHaveBeenCalledTimes(1);
  });

  it('expires the membership cache after 60 seconds', async () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2025-01-01T00:00:00.000Z'));

    const { requireMember, projectRepository } = loadRbacMiddleware();
    projectRepository.findMember.mockResolvedValue(makeMember());

    await requireMember(makeReq(), createMockRes(), createMockNext());

    jest.setSystemTime(new Date('2025-01-01T00:01:01.000Z'));

    await requireMember(makeReq(), createMockRes(), createMockNext());

    expect(projectRepository.findMember).toHaveBeenCalledTimes(2);
    jest.useRealTimers();
  });

  it('invalidateMemberCache forces a fresh lookup', async () => {
    const { requireMember, invalidateMemberCache, projectRepository } =
      loadRbacMiddleware();
    projectRepository.findMember.mockResolvedValue(makeMember());

    await requireMember(makeReq(), createMockRes(), createMockNext());
    invalidateMemberCache('user-1', 'project-1');
    await requireMember(makeReq(), createMockRes(), createMockNext());

    expect(projectRepository.findMember).toHaveBeenCalledTimes(2);
  });

  test.failing(
    'KNOWN BUG: a newly added member is still blocked within 60s (rbac.middleware.js:38-64)',
    async () => {
      const { requireMember, projectRepository } = loadRbacMiddleware();

      projectRepository.findMember.mockResolvedValueOnce(null);
      const firstNext = createMockNext();
      await requireMember(makeReq(), createMockRes(), firstNext);
      expect(firstNext.mock.calls[0][0].statusCode).toBe(403);

      projectRepository.findMember.mockResolvedValueOnce(
        makeMember(ProjectRole.TEAM_MEMBER)
      );
      const secondReq = makeReq();
      const secondNext = createMockNext();
      await requireMember(secondReq, createMockRes(), secondNext);

      expect(secondNext).toHaveBeenCalledWith();
      expect(secondReq.projectMember).toBeDefined();
    }
  );
});

describe('rbac.middleware requireRole', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it('allows a member with an allowed role', async () => {
    const { requireRole, projectRepository } = loadRbacMiddleware();
    const req = makeReq();
    req.projectMember = makeMember(ProjectRole.PROJECT_MANAGER);
    req.projectId = 'project-1';
    const next = createMockNext();

    await requireRole(ProjectRole.PROJECT_MANAGER)(req, createMockRes(), next);

    expect(projectRepository.findMember).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalledWith();
  });

  it('returns 403 and lists the allowed roles for a disallowed role', async () => {
    const { requireRole } = loadRbacMiddleware();
    const req = makeReq();
    req.projectMember = makeMember(ProjectRole.TEAM_MEMBER);
    req.projectId = 'project-1';
    const next = createMockNext();

    await requireRole(ProjectRole.TEAM_LEAD, ProjectRole.PROJECT_MANAGER)(
      req,
      createMockRes(),
      next
    );

    const error = next.mock.calls[0][0];
    expect(error.constructor.name).toBe('AppError');
    expect(error.statusCode).toBe(403);
    expect(error.message).toContain('TEAM_LEAD, PROJECT_MANAGER');
  });

  it('reuses req.projectMember from requireMember without a second lookup', async () => {
    const { requireMember, requireRole, projectRepository } = loadRbacMiddleware();
    projectRepository.findMember.mockResolvedValue(
      makeMember(ProjectRole.PROJECT_MANAGER)
    );
    const req = makeReq();
    const memberNext = createMockNext();
    const roleNext = createMockNext();

    await requireMember(req, createMockRes(), memberNext);
    await requireRole(ProjectRole.PROJECT_MANAGER)(
      req,
      createMockRes(),
      roleNext
    );

    expect(projectRepository.findMember).toHaveBeenCalledTimes(1);
    expect(memberNext).toHaveBeenCalledWith();
    expect(roleNext).toHaveBeenCalledWith();
  });

  it('allows any member when no roles are passed', async () => {
    const { requireRole } = loadRbacMiddleware();
    const req = makeReq();
    req.projectMember = makeMember(ProjectRole.TEAM_MEMBER);
    req.projectId = 'project-1';
    const next = createMockNext();

    await requireRole()(req, createMockRes(), next);

    expect(next).toHaveBeenCalledWith();
  });

  it('returns 400 when projectId is missing', async () => {
    const { requireRole, projectRepository } = loadRbacMiddleware();
    const req = makeReq({ params: {}, body: {}, query: {} });
    const next = createMockNext();

    await requireRole(ProjectRole.TEAM_LEAD)(req, createMockRes(), next);

    expect(projectRepository.findMember).not.toHaveBeenCalled();
    const error = next.mock.calls[0][0];
    expect(error.constructor.name).toBe('AppError');
    expect(error.statusCode).toBe(400);
  });

  it('returns 403 when the user is not a member', async () => {
    const { requireRole, projectRepository } = loadRbacMiddleware();
    projectRepository.findMember.mockResolvedValue(null);
    const next = createMockNext();

    await requireRole(ProjectRole.TEAM_LEAD)(makeReq(), createMockRes(), next);

    const error = next.mock.calls[0][0];
    expect(error.constructor.name).toBe('AppError');
    expect(error.statusCode).toBe(403);
  });

  it('serves the second membership lookup from the cache', async () => {
    const { requireRole, projectRepository } = loadRbacMiddleware();
    projectRepository.findMember.mockResolvedValue(
      makeMember(ProjectRole.TEAM_LEAD)
    );

    await requireRole(ProjectRole.TEAM_LEAD)(
      makeReq(),
      createMockRes(),
      createMockNext()
    );
    await requireRole(ProjectRole.TEAM_LEAD)(
      makeReq(),
      createMockRes(),
      createMockNext()
    );

    expect(projectRepository.findMember).toHaveBeenCalledTimes(1);
  });

  it('expires the membership cache after 60 seconds', async () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2025-01-01T00:00:00.000Z'));

    const { requireRole, projectRepository } = loadRbacMiddleware();
    projectRepository.findMember.mockResolvedValue(
      makeMember(ProjectRole.TEAM_LEAD)
    );

    await requireRole(ProjectRole.TEAM_LEAD)(
      makeReq(),
      createMockRes(),
      createMockNext()
    );

    jest.setSystemTime(new Date('2025-01-01T00:01:01.000Z'));

    await requireRole(ProjectRole.TEAM_LEAD)(
      makeReq(),
      createMockRes(),
      createMockNext()
    );

    expect(projectRepository.findMember).toHaveBeenCalledTimes(2);
  });
});
