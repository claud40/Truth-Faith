import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import {
  DEFAULT_SEED_CATEGORIES,
  SEED_ARTICLES,
  SEED_COMMUNITY_POSTS,
} from './seedData.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
export const AVATAR_UPLOAD_DIR = path.resolve(DATA_DIR, 'uploads', 'avatars');
const DB_PATH = process.env.DATABASE_PATH
  ? path.resolve(process.cwd(), process.env.DATABASE_PATH)
  : path.resolve(DATA_DIR, 'truth_and_faith.db');
const MIGRATIONS_DIR = path.resolve(process.cwd(), 'server', 'db', 'migrations');

let dbInstance: DatabaseSync | null = null;

export function getDb(): DatabaseSync {
  if (dbInstance) {
    return dbInstance;
  }

  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  fs.mkdirSync(AVATAR_UPLOAD_DIR, { recursive: true });

  const db = new DatabaseSync(DB_PATH);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec('PRAGMA busy_timeout = 5000;');

  runMigrations(db);
  seedInitialContent(db);

  dbInstance = db;
  return db;
}

function runMigrations(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS _migrations (
      name TEXT PRIMARY KEY,
      applied_at TEXT NOT NULL
    );
  `);

  if (!fs.existsSync(MIGRATIONS_DIR)) {
    return;
  }

  const migrationFiles = fs
    .readdirSync(MIGRATIONS_DIR)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  const appliedRows = db
    .prepare('SELECT name FROM _migrations')
    .all() as Array<{ name: string }>;
  const appliedSet = new Set(appliedRows.map((r) => r.name));

  for (const file of migrationFiles) {
    if (appliedSet.has(file)) {
      continue;
    }
    const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, file), 'utf8');
    db.exec('BEGIN IMMEDIATE;');
    try {
      db.exec(sql);
      db.prepare(
        'INSERT INTO _migrations (name, applied_at) VALUES (?, ?)'
      ).run(file, new Date().toISOString());
      db.exec('COMMIT;');
    } catch (error) {
      db.exec('ROLLBACK;');
      throw error;
    }
  }
}

function seedInitialContent(db: DatabaseSync): void {
  const now = new Date().toISOString();

  const categoryCount = db
    .prepare('SELECT COUNT(*) as count FROM categories')
    .get() as { count: number };
  if (categoryCount.count === 0) {
    const insertCat = db.prepare(
      'INSERT OR IGNORE INTO categories (name, created_by_user_id, created_at) VALUES (?, NULL, ?)'
    );
    for (const cat of DEFAULT_SEED_CATEGORIES) {
      insertCat.run(cat, now);
    }
  }

  const articleCount = db
    .prepare('SELECT COUNT(*) as count FROM articles')
    .get() as { count: number };
  if (articleCount.count === 0) {
    const insertArt = db.prepare(
      `INSERT OR IGNORE INTO articles (id, author_user_id, title, subtitle, category, status, data_json, created_at, updated_at)
       VALUES (?, NULL, ?, ?, ?, ?, ?, ?, ?)`
    );
    for (const art of SEED_ARTICLES) {
      insertArt.run(
        art.id,
        art.title,
        art.subtitle,
        art.category,
        art.status,
        JSON.stringify(art),
        now,
        now
      );
    }
  }

  const postCount = db
    .prepare('SELECT COUNT(*) as count FROM community_posts')
    .get() as { count: number };
  if (postCount.count === 0) {
    const insertPost = db.prepare(
      `INSERT OR IGNORE INTO community_posts (id, author_user_id, category, post_type, data_json, created_at, updated_at)
       VALUES (?, NULL, ?, ?, ?, ?, ?)`
    );
    for (const post of SEED_COMMUNITY_POSTS) {
      insertPost.run(
        post.id,
        post.category,
        post.postType,
        JSON.stringify(post),
        now,
        now
      );
    }
  }
}

export function writeAuditLog(
  db: DatabaseSync,
  actorUserId: string | null,
  action: string,
  targetType?: string,
  targetId?: string,
  details?: string
): void {
  db.prepare(
    `INSERT INTO audit_logs (id, actor_user_id, action, target_type, target_id, details, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(
    `audit-${crypto.randomUUID()}`,
    actorUserId,
    action,
    targetType ?? null,
    targetId ?? null,
    details ?? null,
    new Date().toISOString()
  );
}

export function getAppliedMigrations(db: DatabaseSync): string[] {
  const rows = db
    .prepare('SELECT name FROM _migrations ORDER BY name ASC')
    .all() as Array<{ name: string }>;
  return rows.map((r) => r.name);
}
