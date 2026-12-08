import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { Request, Response } from 'express';
import { AVATAR_UPLOAD_DIR } from '../db/database.ts';

export const SESSION_COOKIE_NAME = 'tf_session';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const USERNAME_REGEX = /^[a-z0-9_-]{3,30}$/;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function normalizeUsername(username: string): string {
  return username.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email.trim()) && email.trim().length <= 160;
}

export function isValidUsername(username: string): boolean {
  return USERNAME_REGEX.test(username.trim().toLowerCase());
}

export interface PasswordStrengthCheck {
  valid: boolean;
  message?: string;
}

export function validatePasswordStrength(password: string): PasswordStrengthCheck {
  if (typeof password !== 'string' || password.length < 8) {
    return { valid: false, message: 'Password must be at least 8 characters long.' };
  }
  if (password.length > 128) {
    return { valid: false, message: 'Password must not exceed 128 characters.' };
  }
  if (!/[A-Z]/.test(password)) {
    return {
      valid: false,
      message: 'Password must include at least one uppercase letter.',
    };
  }
  if (!/[a-z]/.test(password)) {
    return {
      valid: false,
      message: 'Password must include at least one lowercase letter.',
    };
  }
  if (!/[0-9]/.test(password)) {
    return {
      valid: false,
      message: 'Password must include at least one number.',
    };
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    return {
      valid: false,
      message: 'Password must include at least one special character (e.g., !@#$%).',
    };
  }
  return { valid: true };
}

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = await new Promise<Buffer>((resolve, reject) => {
    crypto.scrypt(password, salt, 64, { N: 16384, r: 8, p: 1 }, (err, key) => {
      if (err) reject(err);
      else resolve(key);
    });
  });
  return `scrypt$${salt}$${derivedKey.toString('hex')}`;
}

export async function verifyPassword(
  password: string,
  storedHash: string | null
): Promise<boolean> {
  if (!storedHash) return false;
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') {
    return false;
  }
  const [, salt, hashHex] = parts;
  if (!salt || !hashHex) return false;

  const expected = Buffer.from(hashHex, 'hex');
  const derivedKey = await new Promise<Buffer>((resolve, reject) => {
    crypto.scrypt(password, salt, 64, { N: 16384, r: 8, p: 1 }, (err, key) => {
      if (err) reject(err);
      else resolve(key);
    });
  });
  if (expected.length !== derivedKey.length) return false;
  return crypto.timingSafeEqual(expected, derivedKey);
}

export function generateOpaqueToken(): string {
  return crypto.randomBytes(32).toString('base64url');
}

export function hashToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

export function timingSafeEqualString(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function parseCookies(req: Request): Record<string, string> {
  const header = req.headers.cookie;
  if (!header) return {};
  const parsed: Record<string, string> = {};
  for (const segment of header.split(';')) {
    const idx = segment.indexOf('=');
    if (idx <= 0) continue;
    const key = segment.slice(0, idx).trim();
    const val = segment.slice(idx + 1).trim();
    try {
      parsed[key] = decodeURIComponent(val);
    } catch {
      parsed[key] = val;
    }
  }
  return parsed;
}

export function setSessionCookie(
  res: Response,
  rawToken: string,
  rememberMe: boolean
): void {
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(rawToken)}`,
    'Path=/',
    'HttpOnly',
    'Secure',
    'SameSite=None',
    'Partitioned',
  ];
  if (rememberMe) {
    parts.push(`Max-Age=${30 * 24 * 60 * 60}`);
  }
  res.append('Set-Cookie', parts.join('; '));
}

export function clearSessionCookie(res: Response): void {
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'Secure',
    'SameSite=None',
    'Partitioned',
    'Max-Age=0',
  ];
  res.append('Set-Cookie', parts.join('; '));
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim().slice(0, 64);
  }
  return (req.ip || req.socket.remoteAddress || 'unknown').slice(0, 64);
}

export function parseDeviceLabel(userAgent: string): string {
  const ua = userAgent.toLowerCase();
  const browser = ua.includes('edg/')
    ? 'Microsoft Edge'
    : ua.includes('chrome/') && !ua.includes('edg/')
      ? 'Chrome'
      : ua.includes('firefox/')
        ? 'Firefox'
        : ua.includes('safari/') && !ua.includes('chrome/')
          ? 'Safari'
          : 'Web Browser';

  const os = ua.includes('iphone') || ua.includes('ipad')
    ? 'iOS'
    : ua.includes('android')
      ? 'Android'
      : ua.includes('windows')
        ? 'Windows'
        : ua.includes('mac os')
          ? 'macOS'
          : ua.includes('linux')
            ? 'Linux'
            : 'Device';

  return `${browser} on ${os}`;
}

export function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, maxLength);
}

export function isSafeHttpOrAssetUrl(url: string | undefined | null): boolean {
  if (!url) return true;
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/api/uploads/')) {
    return !trimmed.includes('..');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export interface ValidatedAvatarUpload {
  ok: true;
  publicUrl: string;
}

export interface InvalidAvatarUpload {
  ok: false;
  error: string;
}

export function saveValidatedAvatarDataUrl(
  dataUrl: string
): ValidatedAvatarUpload | InvalidAvatarUpload {
  const match = /^data:(image\/(?:png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(
    dataUrl.trim()
  );
  if (!match) {
    return {
      ok: false,
      error: 'Profile picture must be a valid PNG, JPEG, or WebP image.',
    };
  }

  const declaredMime = match[1];
  const base64Body = match[2];
  const buffer = Buffer.from(base64Body, 'base64');

  if (buffer.length === 0 || buffer.length > 2 * 1024 * 1024) {
    return {
      ok: false,
      error: 'Profile picture must be smaller than 2 MB.',
    };
  }

  // Magic-byte verification prevents spoofed MIME types or SVG/HTML payloads
  const isPng =
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a;

  const isJpeg =
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff;

  const isWebp =
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP';

  let ext: '.png' | '.jpg' | '.webp' | null = null;
  if (isPng && declaredMime === 'image/png') ext = '.png';
  else if (
    isJpeg &&
    (declaredMime === 'image/jpeg' || declaredMime === 'image/jpg')
  )
    ext = '.jpg';
  else if (isWebp && declaredMime === 'image/webp') ext = '.webp';

  if (!ext) {
    return {
      ok: false,
      error: 'Image file signature did not match a valid PNG, JPEG, or WebP image.',
    };
  }

  fs.mkdirSync(AVATAR_UPLOAD_DIR, { recursive: true });
  const fileName = `${crypto.randomUUID()}${ext}`;
  const resolved = path.resolve(AVATAR_UPLOAD_DIR, fileName);
  if (!resolved.startsWith(AVATAR_UPLOAD_DIR + path.sep)) {
    return { ok: false, error: 'Invalid upload destination.' };
  }

  fs.writeFileSync(resolved, buffer);
  return { ok: true, publicUrl: `/api/uploads/avatars/${fileName}` };
}

export function deleteStoredAvatarIfLocal(avatarUrl: string | null | undefined): void {
  if (!avatarUrl || !avatarUrl.startsWith('/api/uploads/avatars/')) return;
  const fileName = path.basename(avatarUrl);
  if (!/^[0-9a-f-]+\.(png|jpg|webp)$/i.test(fileName)) return;
  const resolved = path.resolve(AVATAR_UPLOAD_DIR, fileName);
  if (!resolved.startsWith(AVATAR_UPLOAD_DIR + path.sep)) return;
  if (fs.existsSync(resolved)) {
    try {
      fs.unlinkSync(resolved);
    } catch {
      // Ignore cleanup error
    }
  }
}
