import crypto from 'node:crypto';
import { Router, type Request, type Response } from 'express';
import { getDb, writeAuditLog } from '../db/database.ts';
import { DEFAULT_SERVER_SETTINGS } from '../db/seedData.ts';
import {
  createRateLimiter,
  getPermissionsForRole,
  requireAuth,
} from '../middleware/authMiddleware.ts';
import {
  dispatchAccountEmail,
  isEmailProviderConfigured,
  resolveAppBaseUrl,
} from '../services/emailService.ts';
import {
  clearSessionCookie,
  generateOpaqueToken,
  getClientIp,
  hashPassword,
  hashToken,
  isValidEmail,
  isValidUsername,
  normalizeEmail,
  normalizeUsername,
  parseCookies,
  parseDeviceLabel,
  sanitizeText,
  saveValidatedAvatarDataUrl,
  setSessionCookie,
  timingSafeEqualString,
  validatePasswordStrength,
  verifyPassword,
} from '../services/security.ts';
import { loadUserAccountPayload } from '../services/userSerializer.ts';

export const authRouter = Router();

const authAttemptLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxAttempts: 12,
  scope: 'auth',
});

const recoveryLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxAttempts: 6,
  scope: 'recovery',
});

function isGoogleOAuthConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID?.trim() &&
      process.env.GOOGLE_CLIENT_SECRET?.trim()
  );
}

function createSessionForUser(
  req: Request,
  res: Response,
  userId: string,
  rememberMe: boolean
): string {
  const db = getDb();
  const sessionId = `sess-${crypto.randomUUID()}`;
  const rawToken = generateOpaqueToken();
  const tokenHash = hashToken(rawToken);
  const now = new Date();
  const ttlMs = rememberMe
    ? 30 * 24 * 60 * 60 * 1000
    : 12 * 60 * 60 * 1000;
  const expiresAt = new Date(now.getTime() + ttlMs).toISOString();
  const userAgent = sanitizeText(req.headers['user-agent'] || 'Browser', 300);

  db.prepare(
    `INSERT INTO user_sessions (
      id, user_id, token_hash, remember_me, user_agent, device_label, ip_address,
      created_at, last_active_at, expires_at, revoked_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL)`
  ).run(
    sessionId,
    userId,
    tokenHash,
    rememberMe ? 1 : 0,
    userAgent,
    parseDeviceLabel(userAgent),
    getClientIp(req),
    now.toISOString(),
    now.toISOString(),
    expiresAt
  );

  setSessionCookie(res, rawToken, rememberMe);
  return sessionId;
}

authRouter.get('/providers', (req: Request, res: Response) => {
  const db = getDb();
  const adminRow = db
    .prepare("SELECT COUNT(*) as count FROM users WHERE role_id = 'administrator'")
    .get() as { count: number };

  res.json({
    googleEnabled: isGoogleOAuthConfigured(),
    emailProviderConfigured: isEmailProviderConfigured(),
    hasAdminAccount: adminRow.count > 0,
    adminBootstrapEnvSet: Boolean(process.env.ADMIN_BOOTSTRAP_PASSCODE?.trim()),
    httpsDetected:
      req.secure || req.headers['x-forwarded-proto'] === 'https',
  });
});

authRouter.get('/me', (req: Request, res: Response) => {
  if (!req.auth?.user) {
    res.json({
      authenticated: false,
      role: 'guest',
      permissions: Array.from(getPermissionsForRole('guest')),
    });
    return;
  }

  const payload = loadUserAccountPayload(req.auth.user.id);
  if (!payload) {
    clearSessionCookie(res);
    res.json({
      authenticated: false,
      role: 'guest',
      permissions: Array.from(getPermissionsForRole('guest')),
    });
    return;
  }

  res.json({
    authenticated: true,
    sessionId: req.auth.sessionId,
    user: payload.user,
    settings: payload.settings,
  });
});

authRouter.post('/register', authAttemptLimiter, async (req: Request, res: Response) => {
  const db = getDb();
  const fullName = sanitizeText(req.body?.fullName, 80);
  const rawUsername = sanitizeText(req.body?.username, 30);
  const rawEmail = sanitizeText(req.body?.email, 160);
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const confirmPassword =
    typeof req.body?.confirmPassword === 'string' ? req.body.confirmPassword : '';
  const country = sanitizeText(req.body?.country, 80);
  const avatarDataUrl =
    typeof req.body?.avatarDataUrl === 'string' ? req.body.avatarDataUrl : '';
  const acceptedTerms = req.body?.acceptedTerms === true;
  const acceptedPrivacy = req.body?.acceptedPrivacy === true;

  const errors: Record<string, string> = {};

  if (fullName.length < 2) {
    errors.fullName = 'Please enter your full name (at least 2 characters).';
  }
  if (!isValidUsername(rawUsername)) {
    errors.username =
      'Username must be 3–30 characters using lowercase letters, numbers, underscores, or hyphens.';
  }
  if (!isValidEmail(rawEmail)) {
    errors.email = 'Please enter a valid email address.';
  }
  const strength = validatePasswordStrength(password);
  if (!strength.valid && strength.message) {
    errors.password = strength.message;
  }
  if (confirmPassword !== password) {
    errors.confirmPassword = 'Passwords do not match.';
  }
  if (country.length < 2) {
    errors.country = 'Please select or enter your country.';
  }
  if (!acceptedTerms || !acceptedPrivacy) {
    errors.terms =
      'You must accept both the Terms & Conditions and Privacy Policy to register.';
  }

  if (Object.keys(errors).length > 0) {
    res.status(400).json({ error: Object.values(errors)[0], errors });
    return;
  }

  const email = normalizeEmail(rawEmail);
  const username = normalizeUsername(rawUsername);

  const existingEmail = db
    .prepare('SELECT id FROM users WHERE email = ?')
    .get(email) as { id: string } | undefined;
  if (existingEmail) {
    res.status(409).json({
      error: 'An account with this email address already exists.',
      errors: { email: 'This email address is already registered.' },
    });
    return;
  }

  const existingUsername = db
    .prepare('SELECT id FROM users WHERE username = ?')
    .get(username) as { id: string } | undefined;
  if (existingUsername) {
    res.status(409).json({
      error: 'This username is already taken.',
      errors: { username: 'This username is already in use. Please choose another.' },
    });
    return;
  }

  let savedAvatarUrl: string | null = null;
  if (avatarDataUrl) {
    const uploadResult = saveValidatedAvatarDataUrl(avatarDataUrl);
    if (uploadResult.ok === false) {
      res.status(400).json({
        error: uploadResult.error,
        errors: { avatar: uploadResult.error },
      });
      return;
    }
    savedAvatarUrl = uploadResult.publicUrl;
  }

  const passwordHash = await hashPassword(password);
  const userId = `usr-${crypto.randomUUID()}`;
  const now = new Date().toISOString();
  const rawVerifyToken = generateOpaqueToken();
  const verifyTokenHash = hashToken(rawVerifyToken);
  const verifyExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

  db.exec('BEGIN IMMEDIATE;');
  try {
    // Role is strictly fixed server-side to 'registered_user' regardless of any input payload
    db.prepare(
      `INSERT INTO users (
        id, username, email, password_hash, role_id, email_verified,
        welcome_completed, account_status, terms_accepted_at, privacy_accepted_at,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, 'registered_user', 0, 0, 'active', ?, ?, ?, ?)`
    ).run(userId, username, email, passwordHash, now, now, now, now);

    db.prepare(
      `INSERT INTO user_profiles (
        user_id, full_name, country, bio, avatar_url, interests_json, following_ids_json, updated_at
      ) VALUES (?, ?, ?, '', ?, '["Bible Studies","Devotionals"]', '[]', ?)`
    ).run(userId, fullName, country, savedAvatarUrl, now);

    db.prepare(
      `INSERT INTO user_preferences (user_id, settings_json, digest_prefs_json, updated_at)
       VALUES (?, ?, ?, ?)`
    ).run(
      userId,
      JSON.stringify(DEFAULT_SERVER_SETTINGS),
      JSON.stringify({
        weeklyDigest: true,
        studyReminders: true,
        communityReplies: true,
        profileVisibility: 'Members Only',
      }),
      now
    );

    db.prepare(
      `INSERT INTO email_verifications (
        id, user_id, target_email, purpose, token_hash, expires_at, used_at, created_at
      ) VALUES (?, ?, ?, 'signup', ?, ?, NULL, ?)`
    ).run(
      `everify-${crypto.randomUUID()}`,
      userId,
      email,
      verifyTokenHash,
      verifyExpiresAt,
      now
    );

    writeAuditLog(
      db,
      userId,
      'USER_REGISTERED',
      'user',
      userId,
      `Registered user @${username} (${country})`
    );
    db.exec('COMMIT;');
  } catch (err) {
    db.exec('ROLLBACK;');
    throw err;
  }

  const baseUrl = resolveAppBaseUrl(req);
  const verifyUrl = `${baseUrl}/#verify-email?token=${encodeURIComponent(rawVerifyToken)}`;
  const emailResult = await dispatchAccountEmail({
    to: email,
    subject: 'Verify your Truth & Faith email address',
    textBody: `Welcome to Truth & Faith, ${fullName}. Confirm your email address by visiting: ${verifyUrl}`,
    actionUrl: verifyUrl,
    purpose: 'email_verification',
  });

  const sessionId = createSessionForUser(req, res, userId, true);
  const payload = loadUserAccountPayload(userId);

  res.status(201).json({
    authenticated: true,
    sessionId,
    user: payload?.user,
    settings: payload?.settings,
    emailDelivery: emailResult,
  });
});

authRouter.post('/login', authAttemptLimiter, async (req: Request, res: Response) => {
  const db = getDb();
  const identifier = sanitizeText(
    req.body?.identifier ?? req.body?.email ?? '',
    160
  ).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const rememberMe = Boolean(req.body?.rememberMe);

  if (!identifier || !password) {
    res.status(400).json({
      error: 'Please enter both your email or username and your password.',
    });
    return;
  }

  const userRow = db
    .prepare(
      `SELECT id, password_hash, account_status
       FROM users
       WHERE email = ? OR username = ?`
    )
    .get(identifier, identifier) as
    | { id: string; password_hash: string | null; account_status: string }
    | undefined;

  if (!userRow) {
    // Perform dummy scrypt verification to prevent timing-based account enumeration
    await verifyPassword(password, 'scrypt$00000000000000000000000000000000$00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000');
    res.status(401).json({
      error: 'Invalid email/username or password.',
    });
    return;
  }

  const validPassword = await verifyPassword(password, userRow.password_hash);
  if (!validPassword) {
    writeAuditLog(
      db,
      userRow.id,
      'LOGIN_FAILED',
      'user',
      userRow.id,
      `Failed sign-in attempt from ${getClientIp(req)}`
    );
    res.status(401).json({
      error: 'Invalid email/username or password.',
    });
    return;
  }

  if (userRow.account_status === 'suspended') {
    res.status(403).json({
      error: 'This account has been suspended. Please contact platform support.',
    });
    return;
  }

  const sessionId = createSessionForUser(req, res, userRow.id, rememberMe);
  writeAuditLog(db, userRow.id, 'LOGIN_SUCCESS', 'session', sessionId);

  const payload = loadUserAccountPayload(userRow.id);
  res.json({
    authenticated: true,
    sessionId,
    user: payload?.user,
    settings: payload?.settings,
  });
});

authRouter.post('/logout', (req: Request, res: Response) => {
  const db = getDb();
  if (req.auth?.sessionId) {
    db.prepare('UPDATE user_sessions SET revoked_at = ? WHERE id = ?').run(
      new Date().toISOString(),
      req.auth.sessionId
    );
    if (req.auth.user) {
      writeAuditLog(
        db,
        req.auth.user.id,
        'LOGOUT',
        'session',
        req.auth.sessionId
      );
    }
  }
  clearSessionCookie(res);
  res.json({ ok: true });
});

authRouter.post('/forgot-password', recoveryLimiter, async (req: Request, res: Response) => {
  const db = getDb();
  const rawEmail = sanitizeText(req.body?.email, 160);

  if (!isValidEmail(rawEmail)) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }

  const email = normalizeEmail(rawEmail);
  const user = db
    .prepare('SELECT id, email, account_status FROM users WHERE email = ?')
    .get(email) as { id: string; email: string; account_status: string } | undefined;

  if (user && user.account_status !== 'suspended') {
    const nowIso = new Date().toISOString();
    const rawToken = generateOpaqueToken();
    const tokenHash = hashToken(rawToken);
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();

    db.prepare(
      'UPDATE password_recoveries SET used_at = ? WHERE user_id = ? AND used_at IS NULL'
    ).run(nowIso, user.id);

    db.prepare(
      `INSERT INTO password_recoveries (id, user_id, token_hash, expires_at, used_at, created_at)
       VALUES (?, ?, ?, ?, NULL, ?)`
    ).run(`prec-${crypto.randomUUID()}`, user.id, tokenHash, expiresAt, nowIso);

    writeAuditLog(
      db,
      user.id,
      'PASSWORD_RECOVERY_REQUESTED',
      'user',
      user.id
    );

    const baseUrl = resolveAppBaseUrl(req);
    const resetUrl = `${baseUrl}/#reset-password?token=${encodeURIComponent(rawToken)}`;
    await dispatchAccountEmail({
      to: user.email,
      subject: 'Truth & Faith password recovery',
      textBody: `A password reset was requested for your Truth & Faith account. Use this link within 30 minutes: ${resetUrl}`,
      actionUrl: resetUrl,
      purpose: 'password_recovery',
    });
  }

  // Always return identical non-enumerating response regardless of whether email exists
  res.json({
    ok: true,
    emailProviderConfigured: isEmailProviderConfigured(),
    message:
      'If an account matches that email address, a password recovery link has been issued.',
  });
});

authRouter.get('/verify-recovery', (req: Request, res: Response) => {
  const rawToken = typeof req.query?.token === 'string' ? req.query.token.trim() : '';
  if (!rawToken) {
    res.status(400).json({ valid: false, error: 'Missing recovery token.' });
    return;
  }
  const db = getDb();
  const row = db
    .prepare(
      'SELECT expires_at, used_at FROM password_recoveries WHERE token_hash = ?'
    )
    .get(hashToken(rawToken)) as
    | { expires_at: string; used_at: string | null }
    | undefined;

  if (!row || row.used_at || row.expires_at <= new Date().toISOString()) {
    res.status(400).json({
      valid: false,
      error: 'This password recovery link is invalid or has expired.',
    });
    return;
  }

  res.json({ valid: true });
});

authRouter.post('/reset-password', recoveryLimiter, async (req: Request, res: Response) => {
  const db = getDb();
  const rawToken = sanitizeText(req.body?.token, 256);
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const confirmPassword =
    typeof req.body?.confirmPassword === 'string' ? req.body.confirmPassword : '';

  if (!rawToken) {
    res.status(400).json({ error: 'Recovery verification token is required.' });
    return;
  }

  const strength = validatePasswordStrength(password);
  if (!strength.valid) {
    res.status(400).json({ error: strength.message });
    return;
  }
  if (password !== confirmPassword) {
    res.status(400).json({ error: 'Passwords do not match.' });
    return;
  }

  const tokenHash = hashToken(rawToken);
  const recovery = db
    .prepare(
      'SELECT id, user_id, expires_at, used_at FROM password_recoveries WHERE token_hash = ?'
    )
    .get(tokenHash) as
    | { id: string; user_id: string; expires_at: string; used_at: string | null }
    | undefined;

  const nowIso = new Date().toISOString();
  if (!recovery || recovery.used_at || recovery.expires_at <= nowIso) {
    res.status(400).json({
      error: 'This recovery link is invalid or has expired. Please request a new one.',
    });
    return;
  }

  const newPasswordHash = await hashPassword(password);

  db.exec('BEGIN IMMEDIATE;');
  try {
    db.prepare(
      'UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?'
    ).run(newPasswordHash, nowIso, recovery.user_id);

    db.prepare('UPDATE password_recoveries SET used_at = ? WHERE id = ?').run(
      nowIso,
      recovery.id
    );

    // Revoke all active sessions after password reset
    db.prepare(
      'UPDATE user_sessions SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL'
    ).run(nowIso, recovery.user_id);

    writeAuditLog(
      db,
      recovery.user_id,
      'PASSWORD_RESET_COMPLETED',
      'user',
      recovery.user_id
    );
    db.exec('COMMIT;');
  } catch (err) {
    db.exec('ROLLBACK;');
    throw err;
  }

  clearSessionCookie(res);
  res.json({
    ok: true,
    message: 'Your password has been updated. Please sign in with your new password.',
  });
});

authRouter.post('/verify-email', (req: Request, res: Response) => {
  const db = getDb();
  const rawToken = sanitizeText(req.body?.token, 256);
  if (!rawToken) {
    res.status(400).json({ error: 'Verification token is required.' });
    return;
  }

  const record = db
    .prepare(
      `SELECT id, user_id, target_email, purpose, expires_at, used_at
       FROM email_verifications
       WHERE token_hash = ?`
    )
    .get(hashToken(rawToken)) as
    | {
        id: string;
        user_id: string;
        target_email: string;
        purpose: 'signup' | 'email_change';
        expires_at: string;
        used_at: string | null;
      }
    | undefined;

  const nowIso = new Date().toISOString();
  if (!record || record.used_at || record.expires_at <= nowIso) {
    res.status(400).json({
      error: 'This verification link is invalid or has expired.',
    });
    return;
  }

  db.exec('BEGIN IMMEDIATE;');
  try {
    if (record.purpose === 'email_change') {
      const conflict = db
        .prepare('SELECT id FROM users WHERE email = ? AND id != ?')
        .get(record.target_email, record.user_id) as { id: string } | undefined;
      if (conflict) {
        db.exec('ROLLBACK;');
        res.status(409).json({
          error: 'That email address is now linked to another account.',
        });
        return;
      }
      db.prepare(
        `UPDATE users
         SET email = ?, pending_email = NULL, email_verified = 1, email_verified_at = ?, updated_at = ?
         WHERE id = ?`
      ).run(record.target_email, nowIso, nowIso, record.user_id);
    } else {
      db.prepare(
        `UPDATE users
         SET email_verified = 1, email_verified_at = ?, updated_at = ?
         WHERE id = ?`
      ).run(nowIso, nowIso, record.user_id);
    }

    db.prepare('UPDATE email_verifications SET used_at = ? WHERE id = ?').run(
      nowIso,
      record.id
    );

    writeAuditLog(
      db,
      record.user_id,
      record.purpose === 'email_change'
        ? 'EMAIL_CHANGED_AND_VERIFIED'
        : 'EMAIL_VERIFIED',
      'user',
      record.user_id,
      record.target_email
    );
    db.exec('COMMIT;');
  } catch (err) {
    db.exec('ROLLBACK;');
    throw err;
  }

  const updated = req.auth?.user?.id === record.user_id
    ? loadUserAccountPayload(record.user_id)
    : null;

  res.json({
    ok: true,
    purpose: record.purpose,
    verifiedEmail: record.target_email,
    user: updated?.user ?? null,
  });
});

authRouter.post('/resend-verification', requireAuth, recoveryLimiter, async (req: Request, res: Response) => {
  const db = getDb();
  const user = req.auth!.user!;
  const targetEmail = user.pendingEmail || user.email;
  const purpose = user.pendingEmail ? 'email_change' : 'signup';

  if (user.emailVerified && !user.pendingEmail) {
    res.json({ ok: true, alreadyVerified: true, message: 'Your email address is already verified.' });
    return;
  }

  const nowIso = new Date().toISOString();
  const rawToken = generateOpaqueToken();
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

  db.prepare(
    'UPDATE email_verifications SET used_at = ? WHERE user_id = ? AND used_at IS NULL'
  ).run(nowIso, user.id);

  db.prepare(
    `INSERT INTO email_verifications (
      id, user_id, target_email, purpose, token_hash, expires_at, used_at, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, NULL, ?)`
  ).run(
    `everify-${crypto.randomUUID()}`,
    user.id,
    targetEmail,
    purpose,
    hashToken(rawToken),
    expiresAt,
    nowIso
  );

  const baseUrl = resolveAppBaseUrl(req);
  const verifyUrl = `${baseUrl}/#verify-email?token=${encodeURIComponent(rawToken)}`;
  const delivery = await dispatchAccountEmail({
    to: targetEmail,
    subject: 'Verify your Truth & Faith email address',
    textBody: `Confirm your email address (${targetEmail}) by visiting: ${verifyUrl}`,
    actionUrl: verifyUrl,
    purpose: purpose === 'email_change' ? 'email_change' : 'email_verification',
  });

  res.json({
    ok: true,
    emailDelivery: delivery,
    message: delivery.delivered
      ? `Verification email sent to ${targetEmail}.`
      : `Verification link generated for ${targetEmail}. Email provider is not configured in environment variables yet—check server logs for the preview verification link.`,
  });
});

// First-run Administrator bootstrap endpoint (locks once claimed when ADMIN_BOOTSTRAP_PASSCODE is unset)
authRouter.post('/claim-admin', authAttemptLimiter, async (req: Request, res: Response) => {
  const db = getDb();
  const envPasscode = process.env.ADMIN_BOOTSTRAP_PASSCODE?.trim() || '';
  const providedPasscode =
    typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';

  const adminRow = db
    .prepare("SELECT COUNT(*) as count FROM users WHERE role_id = 'administrator'")
    .get() as { count: number };

  if (envPasscode) {
    if (!providedPasscode || !timingSafeEqualString(providedPasscode, envPasscode)) {
      res.status(403).json({
        error: 'Invalid administrator bootstrap passcode.',
      });
      return;
    }
  } else if (adminRow.count > 0) {
    res.status(403).json({
      error:
        'An administrator account has already been claimed. Sign in as an existing administrator to assign roles.',
    });
    return;
  }

  const fullName = sanitizeText(req.body?.fullName, 80);
  const rawUsername = sanitizeText(req.body?.username, 30);
  const rawEmail = sanitizeText(req.body?.email, 160);
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const country = sanitizeText(req.body?.country, 80) || 'Global';

  if (fullName.length < 2 || !isValidUsername(rawUsername) || !isValidEmail(rawEmail)) {
    res.status(400).json({
      error: 'Please provide a valid full name, username (3–30 lowercase alphanumeric), and email.',
    });
    return;
  }

  const strength = validatePasswordStrength(password);
  if (!strength.valid) {
    res.status(400).json({ error: strength.message });
    return;
  }

  const email = normalizeEmail(rawEmail);
  const username = normalizeUsername(rawUsername);
  const passwordHash = await hashPassword(password);
  const userId = `usr-admin-${crypto.randomUUID()}`;
  const now = new Date().toISOString();

  db.exec('BEGIN IMMEDIATE;');
  try {
    const recheckAdmin = db
      .prepare("SELECT COUNT(*) as count FROM users WHERE role_id = 'administrator'")
      .get() as { count: number };
    if (!envPasscode && recheckAdmin.count > 0) {
      db.exec('ROLLBACK;');
      res.status(403).json({
        error: 'Administrator setup has already been claimed.',
      });
      return;
    }

    const dup = db
      .prepare('SELECT id FROM users WHERE email = ? OR username = ?')
      .get(email, username) as { id: string } | undefined;
    if (dup) {
      db.exec('ROLLBACK;');
      res.status(409).json({
        error: 'An account with this email or username already exists.',
      });
      return;
    }

    db.prepare(
      `INSERT INTO users (
        id, username, email, password_hash, role_id, email_verified, email_verified_at,
        welcome_completed, account_status, terms_accepted_at, privacy_accepted_at,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, 'administrator', 1, ?, 1, 'active', ?, ?, ?, ?)`
    ).run(userId, username, email, passwordHash, now, now, now, now, now);

    db.prepare(
      `INSERT INTO user_profiles (
        user_id, full_name, country, bio, avatar_url, interests_json, following_ids_json, updated_at
      ) VALUES (?, ?, ?, 'Platform Administrator', NULL, '["Bible Studies","Theology & Teaching"]', '[]', ?)`
    ).run(userId, fullName, country, now);

    db.prepare(
      `INSERT INTO user_preferences (user_id, settings_json, digest_prefs_json, updated_at)
       VALUES (?, ?, ?, ?)`
    ).run(
      userId,
      JSON.stringify(DEFAULT_SERVER_SETTINGS),
      JSON.stringify({
        weeklyDigest: true,
        studyReminders: true,
        communityReplies: true,
        profileVisibility: 'Members Only',
      }),
      now
    );

    writeAuditLog(
      db,
      userId,
      'INITIAL_ADMIN_CLAIMED',
      'user',
      userId,
      `Claimed initial administrator account @${username}`
    );
    db.exec('COMMIT;');
  } catch (err) {
    db.exec('ROLLBACK;');
    throw err;
  }

  const sessionId = createSessionForUser(req, res, userId, true);
  const payload = loadUserAccountPayload(userId);
  res.status(201).json({
    authenticated: true,
    sessionId,
    user: payload?.user,
    settings: payload?.settings,
  });
});

// Optional Google OAuth 2.0 Authorization Code flow when GOOGLE_CLIENT_ID & GOOGLE_CLIENT_SECRET are configured
authRouter.get('/google/start', (req: Request, res: Response) => {
  if (!isGoogleOAuthConfigured()) {
    res.status(501).json({
      error:
        'Google Sign-In is not enabled yet. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET on the server.',
    });
    return;
  }

  const state = generateOpaqueToken();
  const baseUrl = resolveAppBaseUrl(req);
  const redirectUri = `${baseUrl}/api/auth/google/callback`;

  res.append(
    'Set-Cookie',
    `tf_oauth_state=${encodeURIComponent(state)}; Path=/api/auth/google; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=600`
  );

  const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  authUrl.searchParams.set('client_id', process.env.GOOGLE_CLIENT_ID!.trim());
  authUrl.searchParams.set('redirect_uri', redirectUri);
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('scope', 'openid email profile');
  authUrl.searchParams.set('state', state);
  authUrl.searchParams.set('prompt', 'select_account');

  res.redirect(authUrl.toString());
});

authRouter.get('/google/callback', async (req: Request, res: Response) => {
  if (!isGoogleOAuthConfigured()) {
    res.redirect('/#signin');
    return;
  }

  const code = typeof req.query?.code === 'string' ? req.query.code : '';
  const state = typeof req.query?.state === 'string' ? req.query.state : '';
  const cookies = parseCookies(req);
  const expectedState = cookies.tf_oauth_state || '';

  if (!code || !state || !expectedState || !timingSafeEqualString(state, expectedState)) {
    res.redirect('/#signin');
    return;
  }

  const baseUrl = resolveAppBaseUrl(req);
  const redirectUri = `${baseUrl}/api/auth/google/callback`;

  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID!.trim(),
        client_secret: process.env.GOOGLE_CLIENT_SECRET!.trim(),
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    });

    if (!tokenRes.ok) {
      res.redirect('/#signin');
      return;
    }

    const tokenData = (await tokenRes.json()) as { access_token?: string };
    if (!tokenData.access_token) {
      res.redirect('/#signin');
      return;
    }

    const userInfoRes = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    if (!userInfoRes.ok) {
      res.redirect('/#signin');
      return;
    }

    const gUser = (await userInfoRes.json()) as {
      sub?: string;
      email?: string;
      email_verified?: boolean;
      name?: string;
    };

    if (!gUser.sub || !gUser.email || !gUser.email_verified) {
      res.redirect('/#signin');
      return;
    }

    const db = getDb();
    const email = normalizeEmail(gUser.email);
    const existing = db
      .prepare('SELECT id, account_status FROM users WHERE google_sub = ? OR email = ?')
      .get(gUser.sub, email) as { id: string; account_status: string } | undefined;

    let userId: string;
    const now = new Date().toISOString();

    if (existing) {
      if (existing.account_status === 'suspended') {
        res.redirect('/#signin');
        return;
      }
      userId = existing.id;
      db.prepare(
        'UPDATE users SET google_sub = COALESCE(google_sub, ?), email_verified = 1, email_verified_at = COALESCE(email_verified_at, ?), updated_at = ? WHERE id = ?'
      ).run(gUser.sub, now, now, userId);
    } else {
      userId = `usr-${crypto.randomUUID()}`;
      const baseUsername = normalizeUsername(
        email.split('@')[0].replace(/[^a-z0-9_-]/g, '') || 'member'
      ).slice(0, 22);
      const uniqueUsername = `${baseUsername}-${crypto.randomBytes(2).toString('hex')}`;
      const fullName = sanitizeText(gUser.name || baseUsername, 80) || 'Member';

      db.exec('BEGIN IMMEDIATE;');
      try {
        db.prepare(
          `INSERT INTO users (
            id, username, email, google_sub, role_id, email_verified, email_verified_at,
            welcome_completed, account_status, terms_accepted_at, privacy_accepted_at,
            created_at, updated_at
          ) VALUES (?, ?, ?, ?, 'registered_user', 1, ?, 0, 'active', ?, ?, ?, ?)`
        ).run(userId, uniqueUsername, email, gUser.sub, now, now, now, now, now);

        db.prepare(
          `INSERT INTO user_profiles (
            user_id, full_name, country, bio, avatar_url, interests_json, following_ids_json, updated_at
          ) VALUES (?, ?, 'United States', '', NULL, '["Bible Studies","Devotionals"]', '[]', ?)`
        ).run(userId, fullName, now);

        db.prepare(
          `INSERT INTO user_preferences (user_id, settings_json, digest_prefs_json, updated_at)
           VALUES (?, ?, ?, ?)`
        ).run(
          userId,
          JSON.stringify(DEFAULT_SERVER_SETTINGS),
          JSON.stringify({
            weeklyDigest: true,
            studyReminders: true,
            communityReplies: true,
            profileVisibility: 'Members Only',
          }),
          now
        );

        writeAuditLog(db, userId, 'USER_REGISTERED_GOOGLE', 'user', userId, email);
        db.exec('COMMIT;');
      } catch (err) {
        db.exec('ROLLBACK;');
        throw err;
      }
    }

    createSessionForUser(req, res, userId, true);
    res.redirect('/#dashboard-home');
  } catch {
    res.redirect('/#signin');
  }
});
