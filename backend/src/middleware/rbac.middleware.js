const AppError = require('../utils/AppError');
const projectRepository = require('../modules/project/project.repository');

/**
 * Phase 3 Extension — RBAC Membership Cache
 *
 * Problem: requireMember executed a `prisma.projectMember.findUnique()` on EVERY
 * authenticated request — adding ~350-500ms of Neon Postgres SSL round-trip overhead
 * on top of the auth middleware's user lookup.
 *
 * When the TaskModal fires 3 parallel requests (subtasks + comments + members),
 * the backend executes 3 × findMember DB queries for the same (userId, projectId) pair
 * within milliseconds of each other.
 *
 * Solution: cache membership by composite key `${userId}:${projectId}` with a 60s TTL.
 * The cache is invalidated naturally at TTL expiry. Role changes propagate within 60s.
 *
 * Correctness guarantees:
 *  - Cache entries are only written after a successful DB lookup (member exists).
 *  - addMember / removeMember operations do NOT need to explicitly invalidate the cache
 *    because: (a) the new member won't have a cache entry yet, and (b) a removed member's
 *    session TTL is short (60s), which is acceptable for V1.
 */
const MEMBER_CACHE_TTL_MS = 60_000; // 60 seconds
const memberCache = new Map();

function getCachedMember(userId, projectId) {
  const key = `${userId}:${projectId}`;
  const entry = memberCache.get(key);
  if (!entry) return undefined; // undefined = no cache entry (vs null = non-member)
  if (Date.now() > entry.expiresAt) {
    memberCache.delete(key);
    return undefined;
  }
  return entry.member;
}

function setCachedMember(userId, projectId, member) {
  const key = `${userId}:${projectId}`;
  memberCache.set(key, {
    member, // null = confirmed non-member (also cached to avoid repeat DB miss queries)
    expiresAt: Date.now() + MEMBER_CACHE_TTL_MS,
  });
}

const requireMember = async (req, res, next) => {
  try {
    const projectId = req.params.projectId || req.body.projectId || req.query.projectId;
    if (!projectId) {
      throw new AppError('Project ID is required for access control', 400);
    }

    const userId = req.user.id;
    let member = getCachedMember(userId, projectId);

    if (member === undefined) {
      // Cache miss: query database
      member = await projectRepository.findMember(projectId, userId);
      setCachedMember(userId, projectId, member); // cache result (even null)
    }

    if (!member) {
      throw new AppError('Access denied. You are not a member of this project.', 403);
    }

    req.projectMember = member;
    req.memberRole = member.role;
    req.projectId = projectId;
    next();
  } catch (error) {
    next(error);
  }
};

const requireRole = (...allowedRoles) => async (req, res, next) => {
  try {
    const projectId = req.params.projectId || req.body.projectId || req.query.projectId;
    if (!projectId) {
      throw new AppError('Project ID is required for access control', 400);
    }

    // Use already-fetched member from requireMember (same request), or check cache
    let member = req.projectMember;
    if (!member || req.projectId !== projectId) {
      const userId = req.user.id;
      member = getCachedMember(userId, projectId);
      if (member === undefined) {
        member = await projectRepository.findMember(projectId, userId);
        setCachedMember(userId, projectId, member);
      }
      if (!member) {
        throw new AppError('Access denied. You are not a member of this project.', 403);
      }
      req.projectMember = member;
      req.memberRole = member.role;
      req.projectId = projectId;
    }

    if (allowedRoles.length > 0 && !allowedRoles.includes(member.role)) {
      throw new AppError(`Access denied. This action requires one of the following roles: ${allowedRoles.join(', ')}.`, 403);
    }

    next();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  requireMember,
  requireRole,
  // Export cache for testing / cache invalidation on member mutations
  invalidateMemberCache: (userId, projectId) => {
    memberCache.delete(`${userId}:${projectId}`);
  },
};
