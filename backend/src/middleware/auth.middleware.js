const { verifyToken } = require('../utils/jwt');
const AppError = require('../utils/AppError');
const authRepository = require('../modules/auth/auth.repository');

/**
 * Phase 3 — Auth User Cache
 *
 * Problem: every API request hit `prisma.user.findUnique()` (~400ms over Neon Postgres SSL).
 * When the frontend fires 3 parallel requests (e.g. TaskModal Promise.all), this caused
 * 3 × 400ms = 1.2s of aggregate wasted DB time just for authentication.
 *
 * Solution: a lightweight in-memory Map that caches { userId → { user, expiresAt } }
 * for 60 seconds. The cache is keyed by userId (decoded from JWT, already cryptographically
 * verified). TTL is short enough that account deletions or role changes propagate quickly.
 *
 * This does NOT weaken authentication:
 *   - JWT signature is still fully verified via verifyToken() on every request
 *   - Cache entries are only populated after a successful DB lookup
 *   - A non-existent user or deleted user will be evicted once the TTL lapses
 *   - Cache is process-local (no cross-process stale reads) and never persisted
 */
const USER_CACHE_TTL_MS = 60_000; // 60 seconds
const userCache = new Map();

function getCachedUser(userId) {
  const entry = userCache.get(userId);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    userCache.delete(userId);
    return null;
  }
  return entry.user;
}

function setCachedUser(userId, user) {
  userCache.set(userId, {
    user,
    expiresAt: Date.now() + USER_CACHE_TTL_MS,
  });
}

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Authentication required. Please log in.', 401);
    }

    const token = authHeader.split(' ')[1];
    let decoded;
    try {
      decoded = verifyToken(token);
    } catch (err) {
      throw new AppError('Invalid or expired token. Please log in again.', 401);
    }

    // Check in-memory cache first — avoids DB round-trip for burst requests
    let user = getCachedUser(decoded.id);

    if (!user) {
      // Cache miss: hit the database and populate cache
      user = await authRepository.findById(decoded.id);
      if (!user) {
        throw new AppError('The user belonging to this token no longer exists.', 401);
      }
      setCachedUser(decoded.id, user);
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = authenticate;
