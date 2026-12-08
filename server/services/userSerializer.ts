import { getDb } from '../db/database.ts';
import { DEFAULT_SERVER_SETTINGS } from '../db/seedData.ts';
import {
  getPermissionsForRole,
  type CanonicalRoleId,
} from '../middleware/authMiddleware.ts';

export interface SerializedAccountUser {
  id: string;
  username: string;
  name: string;
  email: string;
  pendingEmail: string | null;
  country: string;
  bio: string;
  avatarUrl: string | null;
  role: CanonicalRoleId;
  roleLabel: string;
  emailVerified: boolean;
  welcomeCompleted: boolean;
  accountStatus: string;
  deletionRequestedAt: string | null;
  interests: string[];
  followingIds: string[];
  preferences: {
    weeklyDigest: boolean;
    studyReminders: boolean;
    communityReplies: boolean;
    profileVisibility: 'Members Only' | 'Private';
  };
  permissions: string[];
  createdAt: string;
}

export function loadUserAccountPayload(userId: string): {
  user: SerializedAccountUser;
  settings: typeof DEFAULT_SERVER_SETTINGS;
} | null {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT
        u.id,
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
        p.following_ids_json,
        pref.settings_json,
        pref.digest_prefs_json
       FROM users u
       JOIN roles r ON r.id = u.role_id
       JOIN user_profiles p ON p.user_id = u.id
       LEFT JOIN user_preferences pref ON pref.user_id = u.id
       WHERE u.id = ?`
    )
    .get(userId) as
    | {
        id: string;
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
        settings_json: string | null;
        digest_prefs_json: string | null;
      }
    | undefined;

  if (!row) return null;

  let interests: string[] = [];
  let followingIds: string[] = [];
  let settings = structuredClone(DEFAULT_SERVER_SETTINGS);
  let digestPrefs: SerializedAccountUser['preferences'] = {
    weeklyDigest: true,
    studyReminders: true,
    communityReplies: true,
    profileVisibility: 'Members Only',
  };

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
  if (row.settings_json) {
    try {
      const parsed = JSON.parse(row.settings_json) as Partial<typeof DEFAULT_SERVER_SETTINGS>;
      settings = {
        appearance: { ...DEFAULT_SERVER_SETTINGS.appearance, ...parsed.appearance },
        language: { ...DEFAULT_SERVER_SETTINGS.language, ...parsed.language },
        notifications: { ...DEFAULT_SERVER_SETTINGS.notifications, ...parsed.notifications },
        reading: { ...DEFAULT_SERVER_SETTINGS.reading, ...parsed.reading },
        privacy: { ...DEFAULT_SERVER_SETTINGS.privacy, ...parsed.privacy },
        accessibility: { ...DEFAULT_SERVER_SETTINGS.accessibility, ...parsed.accessibility },
      };
    } catch {
      // Keep default settings
    }
  }
  if (row.digest_prefs_json) {
    try {
      digestPrefs = {
        ...digestPrefs,
        ...(JSON.parse(row.digest_prefs_json) as Partial<SerializedAccountUser['preferences']>),
      };
    } catch {
      // Keep defaults
    }
  }

  const permissions = Array.from(getPermissionsForRole(row.role_id));

  return {
    user: {
      id: row.id,
      username: row.username,
      name: row.full_name,
      email: row.email,
      pendingEmail: row.pending_email,
      country: row.country,
      bio: row.bio,
      avatarUrl: row.avatar_url,
      role: row.role_id,
      roleLabel: row.role_name,
      emailVerified: row.email_verified === 1,
      welcomeCompleted: row.welcome_completed === 1,
      accountStatus: row.account_status,
      deletionRequestedAt: row.deletion_requested_at,
      interests,
      followingIds,
      preferences: digestPrefs,
      permissions,
      createdAt: row.created_at,
    },
    settings,
  };
}
