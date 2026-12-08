import type { NextFunction, Request, Response } from 'express';
import { getDb } from '../db/database.ts';
import {
  clearSessionCookie,
  getClientIp,
  hashToken,
  parseCookies,
  SESSION_COOKIE_NAME,
} from '../services/security.ts';

export type CanonicalRoleId =
  | 'guest'
  | 'registered_user'
  | 'contributor'
  | 'editor'
  | 'administrator';

export interface AuthenticatedUserRecord {
  id: string;
  username: string;
  email: string;
  pendingEmail: string | null;
  roleId: CanonicalRoleId;
  roleName: string;
  emailVerified: boolean;
  welcomeCompleted: boolean;
  accountStatus: string;
  deletionRequestedAt: string | null;
  fullName: string;
  country: string;
  bio: string;
  avatarUrl: string | null;
  interests: string[];
  followingIds: string[];
  createdAt: string;
}

export interface AuthContext {
  user: AuthenticatedUserRecord | null;
  sessionId: string | null;
  permissions: Set<string>;
}

declare global {
  namespace Express {
    interface Request {
      auth?: AuthContext;
    }
  }
}

export function getPermissionsForRole(roleId: CanonicalRoleId): Set<string> {
  const db = getDb();
  const rows = db
    .prepare('SELECT permission_id FROM role_permissions WHERE role_id = ?')
    .all(roleId) as Array<{ permission_id: string }>;
  return new Set(rows.map((r) => r.permission_id));
}

export function loadAuthContext(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const cookies = parseCookies(req);
  const rawToken = cookies[SESSION_COOKIE_NAME];
  const guestPermissions = getPermissionsForRole('guest');

  if (!rawToken) {
    req.auth = { user: null, sessionId: null, permissions: guestPermissions };
    next();
    return;
  }

  const db = getDb();
  const tokenHash = hashToken(rawToken);
  const nowIso = new Date().toISOString();

  const row = db
    .prepare(
      `SELECT
        s.id AS session_id,
        s.expires_at,
        s.revoked_at,
        s.last_active_at,
        u.id AS user_id,
        u.username,
        u.email,
        u.pending_email,
        u.role_id,
        r.name AS role_name,
        u.email_verified,
        u.welcome_completed,
        u.account_status,
        u.deletion_requested_at,
        u.created_at,
        p.full_name,
        p.country,
        p.bio,
        p.avatar_url,
        p.interests_json,
        p.following_ids_json
       FROM user_sessions s
       JOIN users u ON u.id = s.user_id
       JOIN roles r ON r.id = u.role_id
       JOIN user_profiles p ON p.user_id = u.id
       WHERE s.token_hash = ?`
    )
    .get(tokenHash) as
    | {
        session_id: string;
        expires_at: string;
        revoked_at: string | null;
        last_active_at: string;
        user_id: string;
        username: string;
        email: string;
        pending_email: string | null;
        role_id: CanonicalRoleId;
        role_name: string;
        email_verified: number;
        welcome_completed: number;
        account_status: string;
        deletion_requested_at: string | null;
        created_at: string;
        full_name: string;
        country: string;
        bio: string;
        avatar_url: string | null;
        interests_json: string;
        following_ids_json: string;
      }
    | undefined;

  if (!row || row.revoked_at || row.expires_at <= nowIso) {
    clearSessionCookie(res);
    req.auth = { user: null, sessionId: null, permissions: guestPermissions };
    next();
    return;
  }

  // Throttle last_active_at updates to once per 60 seconds
  if (Date.now() - Date.parse(row.last_active_at) > 60_000) {
    db.prepare('UPDATE user_sessions SET last_active_at = ? WHERE id = ?').run(
      nowIso,
      row.session_id
    );
  }

  let interests: string[] = [];
  let followingIds: string[] = [];
  try {
    interests = JSON.parse(row.interests_json) as string[];
  } catch {
    interests = [];
  }
  try {
    followingIds = JSON.parse(row.following_ids_json) as string[];
  } catch {
    followingIds = [];
  }

  req.auth = {
    sessionId: row.session_id,
    permissions: getPermissionsForRole(row.role_id),
    user: {
      id: row.user_id,
      username: row.username,
      email: row.email,
      pendingEmail: row.pending_email,
      roleId: row.role_id,
      roleName: row.role_name,
      emailVerified: row.email_verified === 1,
      welcomeCompleted: row.welcome_completed === 1,
      accountStatus: row.account_status,
      deletionRequestedAt: row.deletion_requested_at,
      fullName: row.full_name,
      country: row.country,
      bio: row.bio,
      avatarUrl: row.avatar_url,
      interests,
      followingIds,
      createdAt: row.created_at,
    },
  };
  next();
}

export function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (!req.auth?.user) {
    res.status(401).json({
      error: 'Authentication required. Please sign in to access this feature.',
    });
    return;
  }
  if (req.auth.user.accountStatus === 'suspended') {
    res.status(403).json({
      error: 'This account has been suspended by an administrator.',
    });
    return;
  }
  next();
}

export function requirePermission(permission: string) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.auth?.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (!req.auth.permissions.has(permission)) {
      res.status(403).json({
        error: `Access denied. Required permission "${permission}" is not granted to role "${req.auth.user.roleName}".`,
      });
      return;
    }
    next();
  };
}

export function requireCsrfProtection(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (
    req.method === 'GET' ||
    req.method === 'HEAD' ||
    req.method === 'OPTIONS'
  ) {
    next();
    return;
  }

  // Verify custom header AND origin match when Origin header is present
  const requestedWith = req.headers['x-requested-with'];
  if (requestedWith !== 'TruthAndFaithApp') {
    res.status(403).json({
      error: 'CSRF protection check failed (missing required request header).',
    });
    return;
  }

  const origin = req.headers.origin;
  if (origin) {
    const forwardedHost = (req.headers['x-forwarded-host'] as string | undefined)
      ?.split(',')[0]
      .trim();
    const expectedHost = forwardedHost || req.headers.host;
    try {
      const originHost = new URL(origin).host;
      if (expectedHost && originHost !== expectedHost) {
        res.status(403).json({
          error: 'Cross-origin state-changing request rejected.',
        });
        return;
      }
    } catch {
      res.status(403).json({ error: 'Invalid Origin header.' });
      return;
    }
  }

  next();
}

interface RateBucket {
  timestamps: number[];
}

export function createRateLimiter(options: {
  windowMs: number;
  maxAttempts: number;
  scope: string;
}) {
  const buckets = new Map<string, RateBucket>();

  return (req: Request, res: Response, next: NextFunction): void => {
    const ip = getClientIp(req);
    const identifier =
      typeof req.body?.identifier === 'string'
        ? req.body.identifier.trim().toLowerCase()
        : typeof req.body?.email === 'string'
          ? req.body.email.trim().toLowerCase()
          : '';
    const key = `${options.scope}:${ip}:${identifier.slice(0, 64)}`;
    const now = Date.now();
    const cutoff = now - options.windowMs;

    const existing = buckets.get(key);
    const recent = existing
      ? existing.timestamps.filter((ts) => ts > cutoff)
      : [];

    if (recent.length >= options.maxAttempts) {
      const oldest = recent[0];
      const retryAfterSec = Math.max(
        1,
        Math.ceil((oldest + options.windowMs - now) / 1000)
      );
      res.setHeader('Retry-After', String(retryAfterSec));
      res.status(429).json({
        error: `Too many authentication attempts. Please wait ${retryAfterSec} seconds before trying again.`,
      });
      return;
    }

    recent.push(now);
    buckets.set(key, { timestamps: recent });
    next();
  };
}
