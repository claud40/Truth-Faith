import crypto from 'node:crypto';
import { Router, type Request, type Response } from 'express';
import { getDb, writeAuditLog } from '../db/database.ts';
import { requireAuth, requirePermission } from '../middleware/authMiddleware.ts';
import { dispatchAccountEmail, resolveAppBaseUrl } from '../services/emailService.ts';
import {
  deleteStoredAvatarIfLocal,
  generateOpaqueToken,
  hashPassword,
  hashToken,
  isValidEmail,
  normalizeEmail,
  sanitizeText,
  saveValidatedAvatarDataUrl,
  validatePasswordStrength,
  verifyPassword,
} from '../services/security.ts';
import { loadUserAccountPayload } from '../services/userSerializer.ts';

export const accountRouter = Router();

accountRouter.use(requireAuth);

accountRouter.put(
  '/profile',
  requirePermission('profile.manage'),
  (req: Request, res: Response) => {
    const db = getDb();
    const userId = req.auth!.user!.id;
    const fullName = sanitizeText(req.body?.name ?? req.body?.fullName, 80);
    const country = sanitizeText(req.body?.country, 80);
    const bio = sanitizeText(req.body?.bio, 500);
    const interests = Array.isArray(req.body?.interests)
      ? req.body.interests
          .filter((i: unknown): i is string => typeof i === 'string')
          .map((i: string) => sanitizeText(i, 60))
          .slice(0, 15)
      : req.auth!.user!.interests;
    const followingIds = Array.isArray(req.body?.followingIds)
      ? req.body.followingIds
          .filter((id: unknown): id is string => typeof id === 'string')
          .map((id: string) => sanitizeText(id, 80))
          .slice(0, 200)
      : req.auth!.user!.followingIds;
    const preferences = req.body?.preferences;

    if (fullName.length < 2) {
      res.status(400).json({ error: 'Display name must be at least 2 characters.' });
      return;
    }

    const now = new Date().toISOString();
    db.prepare(
      `UPDATE user_profiles
       SET full_name = ?, country = COALESCE(NULLIF(?, ''), country), bio = ?,
           interests_json = ?, following_ids_json = ?, updated_at = ?
       WHERE user_id = ?`
    ).run(
      fullName,
      country,
      bio,
      JSON.stringify(interests),
      JSON.stringify(followingIds),
      now,
      userId
    );

    if (preferences && typeof preferences === 'object') {
      const cleanDigest = {
        weeklyDigest: Boolean(preferences.weeklyDigest),
        studyReminders: Boolean(preferences.studyReminders),
        communityReplies: Boolean(preferences.communityReplies),
        profileVisibility:
          preferences.profileVisibility === 'Private' ? 'Private' : 'Members Only',
      };
      db.prepare(
        'UPDATE user_preferences SET digest_prefs_json = ?, updated_at = ? WHERE user_id = ?'
      ).run(JSON.stringify(cleanDigest), now, userId);
    }

    const updated = loadUserAccountPayload(userId);
    res.json({ ok: true, user: updated?.user, settings: updated?.settings });
  }
);

accountRouter.put(
  '/settings',
  requirePermission('profile.manage'),
  (req: Request, res: Response) => {
    const db = getDb();
    const userId = req.auth!.user!.id;
    const nextSettings = req.body?.settings;
    if (!nextSettings || typeof nextSettings !== 'object') {
      res.status(400).json({ error: 'Invalid settings payload.' });
      return;
    }
    const now = new Date().toISOString();
    db.prepare(
      'UPDATE user_preferences SET settings_json = ?, updated_at = ? WHERE user_id = ?'
    ).run(JSON.stringify(nextSettings), now, userId);

    const updated = loadUserAccountPayload(userId);
    res.json({ ok: true, settings: updated?.settings });
  }
);

accountRouter.post(
  '/complete-welcome',
  requirePermission('dashboard.access'),
  (req: Request, res: Response) => {
    const db = getDb();
    const userId = req.auth!.user!.id;
    const interests = Array.isArray(req.body?.interests)
      ? req.body.interests
          .filter((i: unknown): i is string => typeof i === 'string')
          .map((i: string) => sanitizeText(i, 60))
          .slice(0, 15)
      : null;
    const now = new Date().toISOString();

    db.prepare(
      'UPDATE users SET welcome_completed = 1, updated_at = ? WHERE id = ?'
    ).run(now, userId);

    if (interests && interests.length > 0) {
      db.prepare(
        'UPDATE user_profiles SET interests_json = ?, updated_at = ? WHERE user_id = ?'
      ).run(JSON.stringify(interests), now, userId);
    }

    const updated = loadUserAccountPayload(userId);
    res.json({ ok: true, user: updated?.user });
  }
);

accountRouter.post(
  '/avatar',
  requirePermission('profile.manage'),
  (req: Request, res: Response) => {
    const db = getDb();
    const userId = req.auth!.user!.id;
    const currentAvatar = req.auth!.user!.avatarUrl;
    const dataUrl = typeof req.body?.avatarDataUrl === 'string' ? req.body.avatarDataUrl : '';

    if (!dataUrl) {
      res.status(400).json({ error: 'Please select an image file to upload.' });
      return;
    }

    const result = saveValidatedAvatarDataUrl(dataUrl);
    if (result.ok === false) {
      res.status(400).json({ error: result.error });
      return;
    }

    const now = new Date().toISOString();
    db.prepare(
      'UPDATE user_profiles SET avatar_url = ?, updated_at = ? WHERE user_id = ?'
    ).run(result.publicUrl, now, userId);

    deleteStoredAvatarIfLocal(currentAvatar);
    writeAuditLog(db, userId, 'AVATAR_UPDATED', 'user', userId);

    const updated = loadUserAccountPayload(userId);
    res.json({ ok: true, avatarUrl: result.publicUrl, user: updated?.user });
  }
);

accountRouter.delete(
  '/avatar',
  requirePermission('profile.manage'),
  (req: Request, res: Response) => {
    const db = getDb();
    const userId = req.auth!.user!.id;
    const currentAvatar = req.auth!.user!.avatarUrl;

    db.prepare(
      'UPDATE user_profiles SET avatar_url = NULL, updated_at = ? WHERE user_id = ?'
    ).run(new Date().toISOString(), userId);

    deleteStoredAvatarIfLocal(currentAvatar);
    const updated = loadUserAccountPayload(userId);
    res.json({ ok: true, user: updated?.user });
  }
);

accountRouter.post(
  '/change-password',
  requirePermission('profile.manage'),
  async (req: Request, res: Response) => {
    const db = getDb();
    const userId = req.auth!.user!.id;
    const currentPassword =
      typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword =
      typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
    const confirmPassword =
      typeof req.body?.confirmPassword === 'string' ? req.body.confirmPassword : '';

    const userRow = db
      .prepare('SELECT password_hash FROM users WHERE id = ?')
      .get(userId) as { password_hash: string | null } | undefined;

    if (userRow?.password_hash) {
      const ok = await verifyPassword(currentPassword, userRow.password_hash);
      if (!ok) {
        res.status(403).json({ error: 'Current password is incorrect.' });
        return;
      }
    }

    const strength = validatePasswordStrength(newPassword);
    if (!strength.valid) {
      res.status(400).json({ error: strength.message });
      return;
    }
    if (newPassword !== confirmPassword) {
      res.status(400).json({ error: 'New passwords do not match.' });
      return;
    }

    const newHash = await hashPassword(newPassword);
    const nowIso = new Date().toISOString();

    db.exec('BEGIN IMMEDIATE;');
    try {
      db.prepare(
        'UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?'
      ).run(newHash, nowIso, userId);

      // Revoke other active sessions while preserving the current session
      db.prepare(
        'UPDATE user_sessions SET revoked_at = ? WHERE user_id = ? AND id != ? AND revoked_at IS NULL'
      ).run(nowIso, userId, req.auth!.sessionId || '');

      writeAuditLog(db, userId, 'PASSWORD_CHANGED', 'user', userId);
      db.exec('COMMIT;');
    } catch (err) {
      db.exec('ROLLBACK;');
      throw err;
    }

    res.json({
      ok: true,
      message: 'Password updated successfully. All other sessions have been signed out.',
    });
  }
);

accountRouter.post(
  '/change-email',
  requirePermission('profile.manage'),
  async (req: Request, res: Response) => {
    const db = getDb();
    const userId = req.auth!.user!.id;
    const currentPassword =
      typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const rawNewEmail = sanitizeText(req.body?.newEmail, 160);

    if (!isValidEmail(rawNewEmail)) {
      res.status(400).json({ error: 'Please enter a valid new email address.' });
      return;
    }

    const newEmail = normalizeEmail(rawNewEmail);
    if (newEmail === req.auth!.user!.email) {
      res.status(400).json({ error: 'New email matches your current email address.' });
      return;
    }

    const userRow = db
      .prepare('SELECT password_hash FROM users WHERE id = ?')
      .get(userId) as { password_hash: string | null } | undefined;
    if (userRow?.password_hash) {
      const ok = await verifyPassword(currentPassword, userRow.password_hash);
      if (!ok) {
        res.status(403).json({ error: 'Current password confirmation failed.' });
        return;
      }
    }

    const existing = db
      .prepare('SELECT id FROM users WHERE email = ? AND id != ?')
      .get(newEmail, userId) as { id: string } | undefined;
    if (existing) {
      res.status(409).json({
        error: 'That email address is already registered to another account.',
      });
      return;
    }

    const nowIso = new Date().toISOString();
    const rawToken = generateOpaqueToken();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

    db.exec('BEGIN IMMEDIATE;');
    try {
      db.prepare(
        'UPDATE users SET pending_email = ?, updated_at = ? WHERE id = ?'
      ).run(newEmail, nowIso, userId);

      db.prepare(
        "UPDATE email_verifications SET used_at = ? WHERE user_id = ? AND purpose = 'email_change' AND used_at IS NULL"
      ).run(nowIso, userId);

      db.prepare(
        `INSERT INTO email_verifications (
          id, user_id, target_email, purpose, token_hash, expires_at, used_at, created_at
        ) VALUES (?, ?, ?, 'email_change', ?, ?, NULL, ?)`
      ).run(
        `everify-${crypto.randomUUID()}`,
        userId,
        newEmail,
        hashToken(rawToken),
        expiresAt,
        nowIso
      );

      writeAuditLog(
        db,
        userId,
        'EMAIL_CHANGE_REQUESTED',
        'user',
        userId,
        `Pending change to ${newEmail}`
      );
      db.exec('COMMIT;');
    } catch (err) {
      db.exec('ROLLBACK;');
      throw err;
    }

    const baseUrl = resolveAppBaseUrl(req);
    const verifyUrl = `${baseUrl}/#verify-email?token=${encodeURIComponent(rawToken)}`;
    const delivery = await dispatchAccountEmail({
      to: newEmail,
      subject: 'Confirm your new Truth & Faith email address',
      textBody: `Confirm your email address change to ${newEmail} by visiting: ${verifyUrl}`,
      actionUrl: verifyUrl,
      purpose: 'email_change',
    });

    const updated = loadUserAccountPayload(userId);
    res.json({
      ok: true,
      user: updated?.user,
      emailDelivery: delivery,
      message: delivery.delivered
        ? `Verification link sent to ${newEmail}. Your current email remains active until verified.`
        : `Email change verification link prepared for ${newEmail} (logged on server console until SMTP is configured).`,
    });
  }
);

accountRouter.get(
  '/sessions',
  requirePermission('profile.manage'),
  (req: Request, res: Response) => {
    const db = getDb();
    const userId = req.auth!.user!.id;
    const nowIso = new Date().toISOString();
    const rows = db
      .prepare(
        `SELECT id, remember_me, device_label, ip_address, created_at, last_active_at, expires_at
         FROM user_sessions
         WHERE user_id = ? AND revoked_at IS NULL AND expires_at > ?
         ORDER BY last_active_at DESC`
      )
      .all(userId, nowIso) as Array<{
      id: string;
      remember_me: number;
      device_label: string;
      ip_address: string;
      created_at: string;
      last_active_at: string;
      expires_at: string;
    }>;

    res.json({
      sessions: rows.map((row) => ({
        id: row.id,
        deviceLabel: row.device_label,
        ipAddress: row.ip_address,
        rememberMe: row.remember_me === 1,
        createdAt: row.created_at,
        lastActiveAt: row.last_active_at,
        expiresAt: row.expires_at,
        isCurrent: row.id === req.auth!.sessionId,
      })),
    });
  }
);

accountRouter.delete(
  '/sessions/:sessionId',
  requirePermission('profile.manage'),
  (req: Request, res: Response) => {
    const db = getDb();
    const userId = req.auth!.user!.id;
    const targetSessionId = sanitizeText(req.params.sessionId, 80);

    if (targetSessionId === req.auth!.sessionId) {
      res.status(400).json({
        error: 'Use Sign Out to end your current session.',
      });
      return;
    }

    const result = db
      .prepare(
        'UPDATE user_sessions SET revoked_at = ? WHERE id = ? AND user_id = ? AND revoked_at IS NULL'
      )
      .run(new Date().toISOString(), targetSessionId, userId);

    if (result.changes === 0) {
      res.status(404).json({ error: 'Active session not found.' });
      return;
    }

    writeAuditLog(db, userId, 'SESSION_REVOKED', 'session', targetSessionId);
    res.json({ ok: true });
  }
);

accountRouter.post(
  '/sessions/revoke-others',
  requirePermission('profile.manage'),
  (req: Request, res: Response) => {
    const db = getDb();
    const userId = req.auth!.user!.id;
    const nowIso = new Date().toISOString();

    const result = db
      .prepare(
        'UPDATE user_sessions SET revoked_at = ? WHERE user_id = ? AND id != ? AND revoked_at IS NULL'
      )
      .run(nowIso, userId, req.auth!.sessionId || '');

    writeAuditLog(
      db,
      userId,
      'OTHER_SESSIONS_REVOKED',
      'user',
      userId,
      `Revoked ${result.changes} session(s)`
    );
    res.json({ ok: true, revokedCount: Number(result.changes) });
  }
);

accountRouter.get(
  '/export',
  requirePermission('profile.manage'),
  (req: Request, res: Response) => {
    const db = getDb();
    const userId = req.auth!.user!.id;
    const payload = loadUserAccountPayload(userId);
    const sessions = db
      .prepare(
        'SELECT id, device_label, ip_address, created_at, last_active_at, revoked_at FROM user_sessions WHERE user_id = ?'
      )
      .all(userId);
    const authoredArticles = db
      .prepare(
        'SELECT id, title, category, status, created_at, updated_at FROM articles WHERE author_user_id = ?'
      )
      .all(userId);
    const authoredPosts = db
      .prepare(
        'SELECT id, category, post_type, created_at, updated_at FROM community_posts WHERE author_user_id = ?'
      )
      .all(userId);

    writeAuditLog(db, userId, 'PERSONAL_DATA_EXPORTED', 'user', userId);
    res.json({
      exportedAt: new Date().toISOString(),
      platform: 'Truth & Faith',
      account: payload?.user,
      settings: payload?.settings,
      sessions,
      authoredArticles,
      authoredPosts,
    });
  }
);

accountRouter.post(
  '/request-deletion',
  requirePermission('profile.manage'),
  async (req: Request, res: Response) => {
    const db = getDb();
    const userId = req.auth!.user!.id;
    const currentPassword =
      typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const confirmationPhrase = sanitizeText(req.body?.confirmationPhrase, 40);
    const reason = sanitizeText(req.body?.reason, 300);

    if (confirmationPhrase !== 'DELETE') {
      res.status(400).json({
        error: 'Please type DELETE to confirm your account deletion request.',
      });
      return;
    }

    const userRow = db
      .prepare('SELECT password_hash FROM users WHERE id = ?')
      .get(userId) as { password_hash: string | null } | undefined;
    if (userRow?.password_hash) {
      const ok = await verifyPassword(currentPassword, userRow.password_hash);
      if (!ok) {
        res.status(403).json({ error: 'Current password confirmation failed.' });
        return;
      }
    }

    const nowIso = new Date().toISOString();
    db.prepare(
      `UPDATE users
       SET account_status = 'deletion_requested', deletion_requested_at = ?, deletion_reason = ?, updated_at = ?
       WHERE id = ?`
    ).run(nowIso, reason || 'Requested by user', nowIso, userId);

    writeAuditLog(db, userId, 'ACCOUNT_DELETION_REQUESTED', 'user', userId, reason);
    const updated = loadUserAccountPayload(userId);
    res.json({
      ok: true,
      user: updated?.user,
      message:
        'Your account deletion request has been logged for administrator processing. You may continue viewing or cancel by contacting support before final removal.',
    });
  }
);

accountRouter.post(
  '/cancel-deletion',
  requirePermission('profile.manage'),
  (req: Request, res: Response) => {
    const db = getDb();
    const userId = req.auth!.user!.id;
    const nowIso = new Date().toISOString();
    db.prepare(
      `UPDATE users
       SET account_status = 'active', deletion_requested_at = NULL, deletion_reason = NULL, updated_at = ?
       WHERE id = ? AND account_status = 'deletion_requested'`
    ).run(nowIso, userId);

    writeAuditLog(db, userId, 'ACCOUNT_DELETION_CANCELLED', 'user', userId);
    const updated = loadUserAccountPayload(userId);
    res.json({ ok: true, user: updated?.user });
  }
);
