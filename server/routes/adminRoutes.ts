import { Router, type Request, type Response } from 'express';
import { getAppliedMigrations, getDb, writeAuditLog } from '../db/database.ts';
import {
  requireAuth,
  requirePermission,
  type CanonicalRoleId,
} from '../middleware/authMiddleware.ts';
import { isEmailProviderConfigured } from '../services/emailService.ts';
import { sanitizeText } from '../services/security.ts';

export const adminRouter = Router();

adminRouter.use(requireAuth);
adminRouter.use(requirePermission('admin.manage_users'));

const ASSIGNABLE_ROLES: CanonicalRoleId[] = [
  'registered_user',
  'contributor',
  'editor',
  'administrator',
];

adminRouter.get('/overview', (req: Request, res: Response) => {
  const db = getDb();
  const users = db
    .prepare(
      `SELECT
        u.id,
        u.username,
        u.email,
        u.role_id,
        r.name AS role_name,
        u.email_verified,
        u.account_status,
        u.deletion_requested_at,
        u.deletion_reason,
        u.created_at,
        p.full_name,
        p.country
       FROM users u
       JOIN roles r ON r.id = u.role_id
       JOIN user_profiles p ON p.user_id = u.id
       ORDER BY u.created_at DESC`
    )
    .all() as Array<{
    id: string;
    username: string;
    email: string;
    role_id: CanonicalRoleId;
    role_name: string;
    email_verified: number;
    account_status: string;
    deletion_requested_at: string | null;
    deletion_reason: string | null;
    created_at: string;
    full_name: string;
    country: string;
  }>;

  const roles = db
    .prepare('SELECT id, name, description, rank FROM roles ORDER BY rank ASC')
    .all() as Array<{
    id: string;
    name: string;
    description: string;
    rank: number;
  }>;

  const auditLogs = db
    .prepare(
      `SELECT a.id, a.action, a.target_type, a.target_id, a.details, a.created_at, u.username AS actor_username
       FROM audit_logs a
       LEFT JOIN users u ON u.id = a.actor_user_id
       ORDER BY a.created_at DESC
       LIMIT 40`
    )
    .all() as Array<{
    id: string;
    action: string;
    target_type: string | null;
    target_id: string | null;
    details: string | null;
    created_at: string;
    actor_username: string | null;
  }>;

  const stats = {
    totalUsers: users.length,
    verifiedUsers: users.filter((u) => u.email_verified === 1).length,
    deletionRequests: users.filter((u) => u.account_status === 'deletion_requested')
      .length,
    openReports: (
      db
        .prepare(
          "SELECT COUNT(*) as count FROM moderation_reports WHERE status IN ('Submitted', 'Under Review')"
        )
        .get() as { count: number }
    ).count,
    pendingArticles: (
      db
        .prepare(
          "SELECT COUNT(*) as count FROM articles WHERE status = 'Pending Review'"
        )
        .get() as { count: number }
    ).count,
  };

  res.json({
    users: users.map((u) => ({
      id: u.id,
      username: u.username,
      fullName: u.full_name,
      email: u.email,
      country: u.country,
      roleId: u.role_id,
      roleName: u.role_name,
      emailVerified: u.email_verified === 1,
      accountStatus: u.account_status,
      deletionRequestedAt: u.deletion_requested_at,
      deletionReason: u.deletion_reason,
      createdAt: u.created_at,
    })),
    roles,
    auditLogs: auditLogs.map((log) => ({
      id: log.id,
      action: log.action,
      actorUsername: log.actor_username || 'system',
      targetType: log.target_type,
      targetId: log.target_id,
      details: log.details,
      createdAt: log.created_at,
    })),
    stats,
    systemStatus: {
      appliedMigrations: getAppliedMigrations(db),
      emailProviderConfigured: isEmailProviderConfigured(),
      googleEnabled: Boolean(
        process.env.GOOGLE_CLIENT_ID?.trim() &&
          process.env.GOOGLE_CLIENT_SECRET?.trim()
      ),
      httpsDetected: req.secure || req.headers['x-forwarded-proto'] === 'https',
    },
  });
});

adminRouter.patch(
  '/users/:userId/role',
  requirePermission('admin.manage_roles'),
  (req: Request, res: Response) => {
    const db = getDb();
    const targetUserId = sanitizeText(req.params.userId, 120);
    const nextRole = sanitizeText(req.body?.roleId, 40) as CanonicalRoleId;

    if (!ASSIGNABLE_ROLES.includes(nextRole)) {
      res.status(400).json({ error: 'Invalid target role specified.' });
      return;
    }

    const target = db
      .prepare('SELECT id, username, role_id FROM users WHERE id = ?')
      .get(targetUserId) as
      | { id: string; username: string; role_id: CanonicalRoleId }
      | undefined;
    if (!target) {
      res.status(404).json({ error: 'User account not found.' });
      return;
    }

    if (target.role_id === 'administrator' && nextRole !== 'administrator') {
      const adminCount = (
        db
          .prepare("SELECT COUNT(*) as count FROM users WHERE role_id = 'administrator'")
          .get() as { count: number }
      ).count;
      if (adminCount <= 1) {
        res.status(400).json({
          error:
            'Cannot demote the last remaining Administrator account on the platform.',
        });
        return;
      }
    }

    db.prepare('UPDATE users SET role_id = ?, updated_at = ? WHERE id = ?').run(
      nextRole,
      new Date().toISOString(),
      targetUserId
    );

    writeAuditLog(
      db,
      req.auth!.user!.id,
      'USER_ROLE_CHANGED',
      'user',
      targetUserId,
      `@${target.username}: ${target.role_id} -> ${nextRole}`
    );

    res.json({ ok: true, userId: targetUserId, roleId: nextRole });
  }
);

adminRouter.patch(
  '/users/:userId/status',
  requirePermission('admin.manage_users'),
  (req: Request, res: Response) => {
    const db = getDb();
    const targetUserId = sanitizeText(req.params.userId, 120);
    const nextStatus = sanitizeText(req.body?.status, 40);

    if (!['active', 'suspended'].includes(nextStatus)) {
      res.status(400).json({ error: 'Status must be active or suspended.' });
      return;
    }

    if (targetUserId === req.auth!.user!.id) {
      res.status(400).json({
        error: 'Administrators cannot suspend their own active account.',
      });
      return;
    }

    const nowIso = new Date().toISOString();
    const result = db
      .prepare(
        'UPDATE users SET account_status = ?, deletion_requested_at = NULL, deletion_reason = NULL, updated_at = ? WHERE id = ?'
      )
      .run(nextStatus, nowIso, targetUserId);

    if (result.changes === 0) {
      res.status(404).json({ error: 'User account not found.' });
      return;
    }

    if (nextStatus === 'suspended') {
      db.prepare(
        'UPDATE user_sessions SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL'
      ).run(nowIso, targetUserId);
    }

    writeAuditLog(
      db,
      req.auth!.user!.id,
      'USER_STATUS_UPDATED',
      'user',
      targetUserId,
      `Status -> ${nextStatus}`
    );
    res.json({ ok: true });
  }
);

adminRouter.delete(
  '/users/:userId',
  requirePermission('admin.manage_users'),
  (req: Request, res: Response) => {
    const db = getDb();
    const targetUserId = sanitizeText(req.params.userId, 120);

    if (targetUserId === req.auth!.user!.id) {
      res.status(400).json({
        error: 'Administrators cannot delete their own active session account here.',
      });
      return;
    }

    const target = db
      .prepare('SELECT id, username, role_id FROM users WHERE id = ?')
      .get(targetUserId) as
      | { id: string; username: string; role_id: CanonicalRoleId }
      | undefined;

    if (!target) {
      res.status(404).json({ error: 'User account not found.' });
      return;
    }

    if (target.role_id === 'administrator') {
      const adminCount = (
        db
          .prepare("SELECT COUNT(*) as count FROM users WHERE role_id = 'administrator'")
          .get() as { count: number }
      ).count;
      if (adminCount <= 1) {
        res.status(400).json({
          error: 'Cannot delete the last Administrator account.',
        });
        return;
      }
    }

    db.prepare('DELETE FROM users WHERE id = ?').run(targetUserId);
    writeAuditLog(
      db,
      req.auth!.user!.id,
      'USER_ACCOUNT_DELETED',
      'user',
      targetUserId,
      `Removed @${target.username}`
    );
    res.json({ ok: true });
  }
);

adminRouter.delete(
  '/categories/:name',
  requirePermission('admin.manage_categories'),
  (req: Request, res: Response) => {
    const db = getDb();
    const categoryName = sanitizeText(req.params.name, 80);
    db.prepare('DELETE FROM categories WHERE name = ?').run(categoryName);
    writeAuditLog(
      db,
      req.auth!.user!.id,
      'CATEGORY_REMOVED',
      'category',
      categoryName
    );
    const rows = db
      .prepare('SELECT name FROM categories ORDER BY rowid ASC')
      .all() as Array<{ name: string }>;
    res.json({ ok: true, categories: rows.map((r) => r.name) });
  }
);
