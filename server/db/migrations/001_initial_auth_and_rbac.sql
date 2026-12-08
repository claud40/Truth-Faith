-- Migration 001: Users, Profiles, Roles, Permissions, Sessions, Verification, Recovery, Preferences

CREATE TABLE IF NOT EXISTS roles (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  rank INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS permissions (
  id TEXT PRIMARY KEY,
  description TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS role_permissions (
  role_id TEXT NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  permission_id TEXT NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
  PRIMARY KEY (role_id, permission_id)
);

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL UNIQUE COLLATE NOCASE,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  pending_email TEXT,
  password_hash TEXT,
  google_sub TEXT UNIQUE,
  role_id TEXT NOT NULL DEFAULT 'registered_user' REFERENCES roles(id),
  email_verified INTEGER NOT NULL DEFAULT 0,
  email_verified_at TEXT,
  welcome_completed INTEGER NOT NULL DEFAULT 0,
  account_status TEXT NOT NULL DEFAULT 'active',
  deletion_requested_at TEXT,
  deletion_reason TEXT,
  terms_accepted_at TEXT NOT NULL,
  privacy_accepted_at TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_users_role ON users(role_id);
CREATE INDEX IF NOT EXISTS idx_users_status ON users(account_status);

CREATE TABLE IF NOT EXISTS user_profiles (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  country TEXT NOT NULL DEFAULT '',
  bio TEXT NOT NULL DEFAULT '',
  avatar_url TEXT,
  interests_json TEXT NOT NULL DEFAULT '[]',
  following_ids_json TEXT NOT NULL DEFAULT '[]',
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS user_preferences (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  settings_json TEXT NOT NULL,
  digest_prefs_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS user_sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  remember_me INTEGER NOT NULL DEFAULT 0,
  user_agent TEXT NOT NULL,
  device_label TEXT NOT NULL,
  ip_address TEXT NOT NULL,
  created_at TEXT NOT NULL,
  last_active_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  revoked_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_sessions_user ON user_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_expires ON user_sessions(expires_at);

CREATE TABLE IF NOT EXISTS email_verifications (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  target_email TEXT NOT NULL,
  purpose TEXT NOT NULL,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  used_at TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_email_verifications_user ON email_verifications(user_id);

CREATE TABLE IF NOT EXISTS password_recoveries (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  used_at TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_password_recoveries_user ON password_recoveries(user_id);

-- Seed canonical RBAC roles
INSERT OR IGNORE INTO roles (id, name, description, rank) VALUES
  ('guest', 'Guest', 'Browse publicly available content, articles, and Bible study resources.', 0),
  ('registered_user', 'Registered User', 'Access dashboard, join community discussions, save content, and manage personal settings.', 1),
  ('contributor', 'Contributor', 'Create articles and Christian resources, submit content for review, and manage own submissions.', 2),
  ('editor', 'Editor', 'Review submissions, approve or reject content, request revisions, and moderate community discussions.', 3),
  ('administrator', 'Administrator', 'Manage users, roles, categories, reports, platform settings, and administrative tools.', 4);

-- Seed granular permissions
INSERT OR IGNORE INTO permissions (id, description) VALUES
  ('content.browse_public', 'Browse publicly published articles and Bible study materials'),
  ('dashboard.access', 'Access personalized dashboard and study tools'),
  ('community.post', 'Publish community posts'),
  ('community.comment', 'Comment and reply in community discussions'),
  ('community.react', 'React to posts and comments'),
  ('library.save', 'Save articles, studies, posts, and verse bookmarks'),
  ('library.collections', 'Create and manage personal collections and private notes'),
  ('profile.manage', 'Manage personal profile, security, and preferences'),
  ('reports.submit', 'Submit moderation reports for inappropriate content'),
  ('articles.create', 'Create Christian articles and teaching drafts'),
  ('articles.submit_review', 'Submit drafts for editorial review'),
  ('articles.manage_own', 'Edit and manage own article submissions'),
  ('editorial.review', 'Approve, reject, or request revisions on submitted articles'),
  ('editorial.manage_approved', 'Edit and manage approved published articles'),
  ('community.moderate', 'Review moderation reports and remove offending community content'),
  ('admin.manage_users', 'View platform user accounts and account requests'),
  ('admin.manage_roles', 'Assign and update user RBAC roles'),
  ('admin.manage_content', 'Manage all platform articles and content states'),
  ('admin.manage_categories', 'Create and manage platform content categories'),
  ('admin.manage_reports', 'Manage all moderation queues and escalations'),
  ('admin.configure_platform', 'Configure platform-wide settings and view security audit logs');

-- Role -> Permission mappings
INSERT OR IGNORE INTO role_permissions (role_id, permission_id) VALUES
  -- Guest
  ('guest', 'content.browse_public'),

  -- Registered User
  ('registered_user', 'content.browse_public'),
  ('registered_user', 'dashboard.access'),
  ('registered_user', 'community.post'),
  ('registered_user', 'community.comment'),
  ('registered_user', 'community.react'),
  ('registered_user', 'library.save'),
  ('registered_user', 'library.collections'),
  ('registered_user', 'profile.manage'),
  ('registered_user', 'reports.submit'),

  -- Contributor
  ('contributor', 'content.browse_public'),
  ('contributor', 'dashboard.access'),
  ('contributor', 'community.post'),
  ('contributor', 'community.comment'),
  ('contributor', 'community.react'),
  ('contributor', 'library.save'),
  ('contributor', 'library.collections'),
  ('contributor', 'profile.manage'),
  ('contributor', 'reports.submit'),
  ('contributor', 'articles.create'),
  ('contributor', 'articles.submit_review'),
  ('contributor', 'articles.manage_own'),

  -- Editor
  ('editor', 'content.browse_public'),
  ('editor', 'dashboard.access'),
  ('editor', 'community.post'),
  ('editor', 'community.comment'),
  ('editor', 'community.react'),
  ('editor', 'library.save'),
  ('editor', 'library.collections'),
  ('editor', 'profile.manage'),
  ('editor', 'reports.submit'),
  ('editor', 'articles.create'),
  ('editor', 'articles.submit_review'),
  ('editor', 'articles.manage_own'),
  ('editor', 'editorial.review'),
  ('editor', 'editorial.manage_approved'),
  ('editor', 'community.moderate'),

  -- Administrator
  ('administrator', 'content.browse_public'),
  ('administrator', 'dashboard.access'),
  ('administrator', 'community.post'),
  ('administrator', 'community.comment'),
  ('administrator', 'community.react'),
  ('administrator', 'library.save'),
  ('administrator', 'library.collections'),
  ('administrator', 'profile.manage'),
  ('administrator', 'reports.submit'),
  ('administrator', 'articles.create'),
  ('administrator', 'articles.submit_review'),
  ('administrator', 'articles.manage_own'),
  ('administrator', 'editorial.review'),
  ('administrator', 'editorial.manage_approved'),
  ('administrator', 'community.moderate'),
  ('administrator', 'admin.manage_users'),
  ('administrator', 'admin.manage_roles'),
  ('administrator', 'admin.manage_content'),
  ('administrator', 'admin.manage_categories'),
  ('administrator', 'admin.manage_reports'),
  ('administrator', 'admin.configure_platform');
