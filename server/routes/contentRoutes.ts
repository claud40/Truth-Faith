import crypto from 'node:crypto';
import { Router, type Request, type Response } from 'express';
import { getDb, writeAuditLog } from '../db/database.ts';
import {
  requireAuth,
  requirePermission,
} from '../middleware/authMiddleware.ts';
import { isSafeHttpOrAssetUrl, sanitizeText } from '../services/security.ts';

export const contentRouter = Router();

interface StoredArticle {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  tags: string[];
  authorId: string;
  author: string;
  authorRole: string;
  readTime: string;
  scriptureReference: string;
  publishedDate: string;
  publishedAt: string;
  status: string;
  reviewNotes?: string;
  featured?: boolean;
  popularSample?: boolean;
  imageSrc?: string;
  imageAlt?: string;
  imageCaption?: string;
  summary: string;
  richContent: string;
  reflectionPrompts: string[];
  comments?: Array<{
    id: string;
    authorName: string;
    authorRole: string;
    createdAtLabel: string;
    body: string;
    isDemoSample?: boolean;
  }>;
}

interface StoredComment {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: string;
  createdAtLabel: string;
  edited?: boolean;
  body: string;
  userReaction: string | null;
  reactionCounts: Record<string, number>;
  replies: StoredComment[];
  isDemoSample?: boolean;
}

interface StoredPost {
  id: string;
  category: string;
  postType: string;
  authorId: string;
  authorName: string;
  authorRole: string;
  createdAtLabel: string;
  edited?: boolean;
  title?: string;
  body: string;
  bibleVerseReference?: string;
  bibleVerseText?: string;
  imageSrc?: string;
  imageAlt?: string;
  linkedArticleId?: string;
  linkedArticleTitle?: string;
  linkedExternalUrl?: string;
  userReaction: string | null;
  reactionCounts: Record<string, number>;
  isDemoSample: boolean;
  comments: StoredComment[];
}

interface StoredReport {
  id: string;
  targetType: string;
  targetId: string;
  targetTitleOrSnippet: string;
  targetAuthorName: string;
  reporterName: string;
  reason: string;
  details: string;
  createdAtLabel: string;
  status: string;
  moderatorNote?: string;
}

function getAllCategories(): string[] {
  const db = getDb();
  const rows = db
    .prepare('SELECT name FROM categories ORDER BY rowid ASC')
    .all() as Array<{ name: string }>;
  return rows.map((r) => r.name);
}

// Public endpoint (Guests allowed): ONLY Published articles and public category list
contentRouter.get('/public/overview', (_req: Request, res: Response) => {
  const db = getDb();
  const rows = db
    .prepare(
      "SELECT data_json FROM articles WHERE status = 'Published' ORDER BY rowid DESC"
    )
    .all() as Array<{ data_json: string }>;

  const articles = rows.map((r) => JSON.parse(r.data_json) as StoredArticle);
  res.json({
    articles,
    categories: getAllCategories(),
  });
});

// Workspace endpoint: Role-filtered articles enforced on the backend
contentRouter.get(
  '/workspace/articles',
  requireAuth,
  requirePermission('dashboard.access'),
  (req: Request, res: Response) => {
    const db = getDb();
    const user = req.auth!.user!;
    const canReview = req.auth!.permissions.has('editorial.review');
    const isContributor = req.auth!.permissions.has('articles.create');

    let rows: Array<{ data_json: string }>;
    if (canReview) {
      rows = db
        .prepare('SELECT data_json FROM articles ORDER BY rowid DESC')
        .all() as Array<{ data_json: string }>;
    } else if (isContributor) {
      rows = db
        .prepare(
          "SELECT data_json FROM articles WHERE status = 'Published' OR author_user_id = ? ORDER BY rowid DESC"
        )
        .all(user.id) as Array<{ data_json: string }>;
    } else {
      rows = db
        .prepare(
          "SELECT data_json FROM articles WHERE status = 'Published' ORDER BY rowid DESC"
        )
        .all() as Array<{ data_json: string }>;
    }

    res.json({
      articles: rows.map((r) => JSON.parse(r.data_json) as StoredArticle),
      categories: getAllCategories(),
    });
  }
);

// Create or update contributor/editor article (Backend enforces ownership + permission)
contentRouter.post(
  '/workspace/articles',
  requireAuth,
  requirePermission('articles.create'),
  (req: Request, res: Response) => {
    const db = getDb();
    const user = req.auth!.user!;
    const canReview = req.auth!.permissions.has('editorial.review');
    const body = req.body as Partial<StoredArticle>;

    const title = sanitizeText(body.title, 180);
    const subtitle = sanitizeText(body.subtitle, 240);
    const category = sanitizeText(body.category, 80);
    const summary = sanitizeText(body.summary, 600);
    const richContent = sanitizeText(body.richContent, 40_000);
    const scriptureReference = sanitizeText(body.scriptureReference, 120);
    const readTime = sanitizeText(body.readTime, 40) || '5 min read';
    const imageSrc = sanitizeText(body.imageSrc, 400) || undefined;
    const imageAlt = sanitizeText(body.imageAlt, 240) || undefined;
    const imageCaption = sanitizeText(body.imageCaption, 240) || undefined;

    if (!title || !summary || !richContent || !category) {
      res.status(400).json({
        error: 'Title, category, summary, and article content are required.',
      });
      return;
    }

    if (imageSrc && !isSafeHttpOrAssetUrl(imageSrc)) {
      res.status(400).json({
        error: 'Featured image URL must use HTTP(S) or a platform asset path.',
      });
      return;
    }

    const requestedStatus = sanitizeText(body.status, 40) || 'Draft';
    const allowedStatus = canReview
      ? ['Draft', 'Pending Review', 'Needs Revision', 'Published', 'Rejected'].includes(
          requestedStatus
        )
        ? requestedStatus
        : 'Draft'
      : requestedStatus === 'Pending Review'
        ? 'Pending Review'
        : 'Draft';

    const now = new Date().toISOString();
    const articleId = sanitizeText(body.id, 120) || `art-${crypto.randomUUID()}`;

    const existing = db
      .prepare('SELECT id, author_user_id, data_json FROM articles WHERE id = ?')
      .get(articleId) as
      | { id: string; author_user_id: string | null; data_json: string }
      | undefined;

    if (existing && existing.author_user_id !== user.id && !canReview) {
      res.status(403).json({
        error: 'You can only edit your own article submissions.',
      });
      return;
    }

    const prevData = existing
      ? (JSON.parse(existing.data_json) as StoredArticle)
      : null;

    const savedArticle: StoredArticle = {
      id: articleId,
      title,
      subtitle: subtitle || summary.slice(0, 110),
      category,
      tags: Array.isArray(body.tags)
        ? body.tags
            .filter((t): t is string => typeof t === 'string')
            .map((t) => sanitizeText(t, 40))
            .slice(0, 10)
        : [],
      authorId: prevData?.authorId || user.id,
      author: prevData?.author || user.fullName,
      authorRole: prevData?.authorRole || user.roleName,
      readTime,
      scriptureReference: scriptureReference || 'Scripture Reflection',
      publishedDate:
        allowedStatus === 'Published'
          ? prevData?.publishedDate && prevData.status === 'Published'
            ? prevData.publishedDate
            : 'December 2026'
          : allowedStatus,
      publishedAt:
        allowedStatus === 'Published'
          ? prevData?.publishedAt || now.slice(0, 10)
          : now.slice(0, 10),
      status: allowedStatus,
      reviewNotes: prevData?.reviewNotes,
      featured: prevData?.featured,
      imageSrc,
      imageAlt,
      imageCaption,
      summary,
      richContent,
      reflectionPrompts: Array.isArray(body.reflectionPrompts)
        ? body.reflectionPrompts
            .filter((p): p is string => typeof p === 'string')
            .map((p) => sanitizeText(p, 300))
            .slice(0, 8)
        : [],
      comments: prevData?.comments || [],
    };

    if (existing) {
      db.prepare(
        `UPDATE articles
         SET title = ?, subtitle = ?, category = ?, status = ?, data_json = ?, updated_at = ?
         WHERE id = ?`
      ).run(
        savedArticle.title,
        savedArticle.subtitle,
        savedArticle.category,
        savedArticle.status,
        JSON.stringify(savedArticle),
        now,
        articleId
      );
    } else {
      db.prepare(
        `INSERT INTO articles (id, author_user_id, title, subtitle, category, status, data_json, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        articleId,
        user.id,
        savedArticle.title,
        savedArticle.subtitle,
        savedArticle.category,
        savedArticle.status,
        JSON.stringify(savedArticle),
        now,
        now
      );
    }

    writeAuditLog(
      db,
      user.id,
      existing ? 'ARTICLE_UPDATED' : 'ARTICLE_CREATED',
      'article',
      articleId,
      `${savedArticle.title} (${savedArticle.status})`
    );

    res.json({ ok: true, article: savedArticle });
  }
);

// Editorial review endpoint (Editors & Administrators only)
contentRouter.post(
  '/workspace/articles/:articleId/review',
  requireAuth,
  requirePermission('editorial.review'),
  (req: Request, res: Response) => {
    const db = getDb();
    const articleId = sanitizeText(req.params.articleId, 120);
    const nextStatus = sanitizeText(req.body?.status, 40);
    const reviewNotes = sanitizeText(req.body?.reviewNotes, 1000);

    if (!['Published', 'Needs Revision', 'Rejected'].includes(nextStatus)) {
      res.status(400).json({
        error: 'Editorial decision must be Published, Needs Revision, or Rejected.',
      });
      return;
    }

    const row = db
      .prepare('SELECT data_json FROM articles WHERE id = ?')
      .get(articleId) as { data_json: string } | undefined;
    if (!row) {
      res.status(404).json({ error: 'Article not found.' });
      return;
    }

    const now = new Date().toISOString();
    const article = JSON.parse(row.data_json) as StoredArticle;
    const updated: StoredArticle = {
      ...article,
      status: nextStatus,
      publishedDate: nextStatus === 'Published' ? 'December 2026' : nextStatus,
      publishedAt:
        nextStatus === 'Published' ? now.slice(0, 10) : article.publishedAt,
      reviewNotes: reviewNotes || undefined,
    };

    db.prepare(
      'UPDATE articles SET status = ?, data_json = ?, updated_at = ? WHERE id = ?'
    ).run(nextStatus, JSON.stringify(updated), now, articleId);

    writeAuditLog(
      db,
      req.auth!.user!.id,
      'ARTICLE_REVIEWED',
      'article',
      articleId,
      `Decision: ${nextStatus}`
    );

    res.json({ ok: true, article: updated });
  }
);

contentRouter.post(
  '/workspace/articles/:articleId/comments',
  requireAuth,
  requirePermission('community.comment'),
  (req: Request, res: Response) => {
    const db = getDb();
    const articleId = sanitizeText(req.params.articleId, 120);
    const body = sanitizeText(req.body?.body, 2000);
    if (!body) {
      res.status(400).json({ error: 'Comment text cannot be empty.' });
      return;
    }

    const row = db
      .prepare('SELECT data_json, status FROM articles WHERE id = ?')
      .get(articleId) as { data_json: string; status: string } | undefined;
    if (!row || row.status !== 'Published') {
      res.status(404).json({ error: 'Published article not found.' });
      return;
    }

    const article = JSON.parse(row.data_json) as StoredArticle;
    const user = req.auth!.user!;
    const updated: StoredArticle = {
      ...article,
      comments: [
        ...(article.comments || []),
        {
          id: `art-comment-${crypto.randomUUID()}`,
          authorName: user.fullName,
          authorRole: user.roleName,
          createdAtLabel: 'Just now',
          body,
        },
      ],
    };

    db.prepare('UPDATE articles SET data_json = ?, updated_at = ? WHERE id = ?').run(
      JSON.stringify(updated),
      new Date().toISOString(),
      articleId
    );

    res.json({ ok: true, article: updated });
  }
);

contentRouter.post(
  '/workspace/categories',
  requireAuth,
  requirePermission('admin.manage_categories'),
  (req: Request, res: Response) => {
    const db = getDb();
    const name = sanitizeText(req.body?.name, 60);
    if (name.length < 2) {
      res.status(400).json({ error: 'Category name must be at least 2 characters.' });
      return;
    }

    const existing = getAllCategories();
    if (existing.some((c) => c.toLowerCase() === name.toLowerCase())) {
      res.status(409).json({ error: 'This category already exists.' });
      return;
    }

    db.prepare(
      'INSERT INTO categories (name, created_by_user_id, created_at) VALUES (?, ?, ?)'
    ).run(name, req.auth!.user!.id, new Date().toISOString());

    writeAuditLog(db, req.auth!.user!.id, 'CATEGORY_ADDED', 'category', name);
    res.status(201).json({ ok: true, categories: getAllCategories() });
  }
);

// Community & Moderation Routes
contentRouter.get(
  '/workspace/community',
  requireAuth,
  requirePermission('dashboard.access'),
  (req: Request, res: Response) => {
    const db = getDb();
    const postRows = db
      .prepare('SELECT data_json FROM community_posts ORDER BY rowid DESC')
      .all() as Array<{ data_json: string }>;

    const posts = postRows.map((r) => JSON.parse(r.data_json) as StoredPost);

    // Registered users only expose safe public profile fields (never email or private PII)
    const memberRows = db
      .prepare(
        `SELECT u.id, u.username, r.name AS role_name, p.full_name, p.bio, p.avatar_url, p.interests_json, pref.digest_prefs_json, pref.settings_json
         FROM users u
         JOIN roles r ON r.id = u.role_id
         JOIN user_profiles p ON p.user_id = u.id
         LEFT JOIN user_preferences pref ON pref.user_id = u.id
         WHERE u.account_status != 'suspended'
         ORDER BY u.created_at DESC
         LIMIT 50`
      )
      .all() as Array<{
      id: string;
      username: string;
      role_name: string;
      full_name: string;
      bio: string;
      avatar_url: string | null;
      interests_json: string;
      digest_prefs_json: string | null;
      settings_json: string | null;
    }>;

    const registeredMembers = memberRows
      .filter((m) => {
        try {
          const prefs = m.digest_prefs_json ? JSON.parse(m.digest_prefs_json) : {};
          return prefs.profileVisibility !== 'Private' || m.id === req.auth!.user!.id;
        } catch {
          return true;
        }
      })
      .map((m) => {
        let showInfo = true;
        try {
          const s = m.settings_json ? JSON.parse(m.settings_json) : {};
          if (s.privacy && s.privacy.showPersonalInfo === false) {
            showInfo = false;
          }
        } catch {
          showInfo = true;
        }
        return {
          id: m.id,
          name: m.full_name,
          roleLabel: `${m.role_name} · @${m.username}`,
          bio: showInfo ? m.bio : '',
          avatarUrl: m.avatar_url,
          interests: showInfo ? (JSON.parse(m.interests_json) as string[]) : [],
          followsCurrentUser: false,
          isDemoSample: false,
        };
      });

    const canModerate = req.auth!.permissions.has('community.moderate');
    const reports = canModerate
      ? (
          db
            .prepare('SELECT data_json FROM moderation_reports ORDER BY rowid DESC')
            .all() as Array<{ data_json: string }>
        ).map((r) => JSON.parse(r.data_json) as StoredReport)
      : [];

    res.json({ posts, registeredMembers, reports });
  }
);

contentRouter.post(
  '/workspace/community/posts',
  requireAuth,
  requirePermission('community.post'),
  (req: Request, res: Response) => {
    const db = getDb();
    const user = req.auth!.user!;
    const body = req.body as Partial<StoredPost>;

    const postBody = sanitizeText(body.body, 5000);
    const title = sanitizeText(body.title, 180) || undefined;
    const category = sanitizeText(body.category, 60) || 'General Discussions';
    const postType = sanitizeText(body.postType, 40) || 'Discussion';
    const imageSrc = sanitizeText(body.imageSrc, 400) || undefined;
    const linkedExternalUrl = sanitizeText(body.linkedExternalUrl, 400) || undefined;

    if (!postBody) {
      res.status(400).json({ error: 'Post content is required.' });
      return;
    }
    if (!isSafeHttpOrAssetUrl(imageSrc) || !isSafeHttpOrAssetUrl(linkedExternalUrl)) {
      res.status(400).json({ error: 'Invalid or unsafe link or image URL.' });
      return;
    }

    const now = new Date().toISOString();
    const postId = sanitizeText(body.id, 120) || `post-${crypto.randomUUID()}`;
    const existing = db
      .prepare('SELECT author_user_id, data_json FROM community_posts WHERE id = ?')
      .get(postId) as { author_user_id: string | null; data_json: string } | undefined;

    if (existing) {
      if (existing.author_user_id !== user.id) {
        res.status(403).json({ error: 'You can only edit your own community posts.' });
        return;
      }
      const prev = JSON.parse(existing.data_json) as StoredPost;
      const updated: StoredPost = {
        ...prev,
        category,
        postType,
        title,
        body: postBody,
        bibleVerseReference: sanitizeText(body.bibleVerseReference, 120) || undefined,
        bibleVerseText: sanitizeText(body.bibleVerseText, 1200) || undefined,
        imageSrc,
        imageAlt: sanitizeText(body.imageAlt, 200) || undefined,
        linkedArticleId: sanitizeText(body.linkedArticleId, 120) || undefined,
        linkedArticleTitle: sanitizeText(body.linkedArticleTitle, 200) || undefined,
        linkedExternalUrl,
        edited: true,
      };
      db.prepare(
        'UPDATE community_posts SET category = ?, post_type = ?, data_json = ?, updated_at = ? WHERE id = ?'
      ).run(category, postType, JSON.stringify(updated), now, postId);
      res.json({ ok: true, post: updated });
      return;
    }

    const created: StoredPost = {
      id: postId,
      category,
      postType,
      authorId: user.id,
      authorName: user.fullName,
      authorRole: user.roleName,
      createdAtLabel: 'Just now',
      title,
      body: postBody,
      bibleVerseReference: sanitizeText(body.bibleVerseReference, 120) || undefined,
      bibleVerseText: sanitizeText(body.bibleVerseText, 1200) || undefined,
      imageSrc,
      imageAlt: sanitizeText(body.imageAlt, 200) || undefined,
      linkedArticleId: sanitizeText(body.linkedArticleId, 120) || undefined,
      linkedArticleTitle: sanitizeText(body.linkedArticleTitle, 200) || undefined,
      linkedExternalUrl,
      userReaction: null,
      reactionCounts: { Like: 0, Love: 0, Insightful: 0, Amen: 0 },
      isDemoSample: false,
      comments: [],
    };

    db.prepare(
      'INSERT INTO community_posts (id, author_user_id, category, post_type, data_json, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).run(postId, user.id, category, postType, JSON.stringify(created), now, now);

    res.status(201).json({ ok: true, post: created });
  }
);

contentRouter.delete(
  '/workspace/community/posts/:postId',
  requireAuth,
  requirePermission('community.post'),
  (req: Request, res: Response) => {
    const db = getDb();
    const postId = sanitizeText(req.params.postId, 120);
    const existing = db
      .prepare('SELECT author_user_id FROM community_posts WHERE id = ?')
      .get(postId) as { author_user_id: string | null } | undefined;

    if (!existing) {
      res.status(404).json({ error: 'Post not found.' });
      return;
    }

    const canModerate = req.auth!.permissions.has('community.moderate');
    if (existing.author_user_id !== req.auth!.user!.id && !canModerate) {
      res.status(403).json({ error: 'You can only delete your own posts.' });
      return;
    }

    db.prepare('DELETE FROM community_posts WHERE id = ?').run(postId);
    res.json({ ok: true });
  }
);

contentRouter.post(
  '/workspace/community/posts/:postId/comments',
  requireAuth,
  requirePermission('community.comment'),
  (req: Request, res: Response) => {
    const db = getDb();
    const postId = sanitizeText(req.params.postId, 120);
    const body = sanitizeText(req.body?.body, 2500);
    const parentCommentId = sanitizeText(req.body?.parentCommentId, 120) || null;

    if (!body) {
      res.status(400).json({ error: 'Comment text is required.' });
      return;
    }

    const row = db
      .prepare('SELECT data_json FROM community_posts WHERE id = ?')
      .get(postId) as { data_json: string } | undefined;
    if (!row) {
      res.status(404).json({ error: 'Post not found.' });
      return;
    }

    const user = req.auth!.user!;
    const post = JSON.parse(row.data_json) as StoredPost;
    const newComment: StoredComment = {
      id: `${parentCommentId ? 'reply' : 'comment'}-${crypto.randomUUID()}`,
      authorId: user.id,
      authorName: user.fullName,
      authorRole: user.roleName,
      createdAtLabel: 'Just now',
      body,
      userReaction: null,
      reactionCounts: { Like: 0, Love: 0, Insightful: 0, Amen: 0 },
      replies: [],
    };

    if (parentCommentId) {
      post.comments = post.comments.map((c) =>
        c.id === parentCommentId
          ? { ...c, replies: [...(c.replies || []), newComment] }
          : c
      );
    } else {
      post.comments = [...post.comments, newComment];
    }

    db.prepare(
      'UPDATE community_posts SET data_json = ?, updated_at = ? WHERE id = ?'
    ).run(JSON.stringify(post), new Date().toISOString(), postId);

    res.status(201).json({ ok: true, post });
  }
);

contentRouter.post(
  '/workspace/reports',
  requireAuth,
  requirePermission('reports.submit'),
  (req: Request, res: Response) => {
    const db = getDb();
    const user = req.auth!.user!;
    const targetType = sanitizeText(req.body?.targetType, 40);
    const targetId = sanitizeText(req.body?.targetId, 120);
    const targetTitleOrSnippet = sanitizeText(req.body?.targetTitleOrSnippet, 200);
    const targetAuthorName = sanitizeText(req.body?.targetAuthorName, 80);
    const reason = sanitizeText(req.body?.reason, 80);
    const details = sanitizeText(req.body?.details, 1000);

    if (!targetType || !targetId || !reason) {
      res.status(400).json({ error: 'Report target and reason are required.' });
      return;
    }

    const reportId = `report-${crypto.randomUUID()}`;
    const now = new Date().toISOString();
    const report: StoredReport = {
      id: reportId,
      targetType,
      targetId,
      targetTitleOrSnippet,
      targetAuthorName,
      reporterName: user.fullName,
      reason,
      details,
      createdAtLabel: 'Just now',
      status: 'Submitted',
    };

    db.prepare(
      `INSERT INTO moderation_reports (id, reporter_user_id, target_type, target_id, status, data_json, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      reportId,
      user.id,
      targetType,
      targetId,
      'Submitted',
      JSON.stringify(report),
      now,
      now
    );

    writeAuditLog(db, user.id, 'REPORT_SUBMITTED', targetType, targetId, reason);
    res.status(201).json({ ok: true, report });
  }
);

contentRouter.post(
  '/workspace/reports/:reportId/resolve',
  requireAuth,
  requirePermission('community.moderate'),
  (req: Request, res: Response) => {
    const db = getDb();
    const reportId = sanitizeText(req.params.reportId, 120);
    const status = sanitizeText(req.body?.status, 60);
    const moderatorNote = sanitizeText(req.body?.moderatorNote, 600);
    const removeContent = Boolean(req.body?.removeContent);

    const row = db
      .prepare('SELECT data_json FROM moderation_reports WHERE id = ?')
      .get(reportId) as { data_json: string } | undefined;
    if (!row) {
      res.status(404).json({ error: 'Moderation report not found.' });
      return;
    }

    const now = new Date().toISOString();
    const report = JSON.parse(row.data_json) as StoredReport;
    const updatedReport: StoredReport = {
      ...report,
      status,
      moderatorNote: moderatorNote || undefined,
    };

    db.prepare(
      'UPDATE moderation_reports SET status = ?, data_json = ?, updated_at = ? WHERE id = ?'
    ).run(status, JSON.stringify(updatedReport), now, reportId);

    if (removeContent) {
      if (report.targetType === 'Post') {
        db.prepare('DELETE FROM community_posts WHERE id = ?').run(report.targetId);
      } else if (report.targetType === 'Comment') {
        const allPosts = db
          .prepare('SELECT id, data_json FROM community_posts')
          .all() as Array<{ id: string; data_json: string }>;
        const removeRecursive = (items: StoredComment[]): StoredComment[] =>
          items
            .filter((item) => item.id !== report.targetId)
            .map((item) => ({ ...item, replies: removeRecursive(item.replies || []) }));

        for (const postRow of allPosts) {
          const parsed = JSON.parse(postRow.data_json) as StoredPost;
          parsed.comments = removeRecursive(parsed.comments || []);
          db.prepare(
            'UPDATE community_posts SET data_json = ?, updated_at = ? WHERE id = ?'
          ).run(JSON.stringify(parsed), now, postRow.id);
        }
      }
    }

    writeAuditLog(
      db,
      req.auth!.user!.id,
      'REPORT_RESOLVED',
      report.targetType,
      report.targetId,
      `${status} (removeContent=${removeContent})`
    );

    res.json({ ok: true, report: updatedReport });
  }
);
