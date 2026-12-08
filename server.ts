import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { AVATAR_UPLOAD_DIR, getDb } from './server/db/database.ts';
import {
  loadAuthContext,
  requireCsrfProtection,
} from './server/middleware/authMiddleware.ts';
import { accountRouter } from './server/routes/accountRoutes.ts';
import { adminRouter } from './server/routes/adminRoutes.ts';
import { authRouter } from './server/routes/authRoutes.ts';
import { contentRouter } from './server/routes/contentRoutes.ts';

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

async function startServer() {
  // Initialize SQLite database & apply pending schema migrations on boot
  getDb();

  const app = express();
  app.set('trust proxy', 1);

  // Baseline security headers (avoid X-Frame-Options so iframe preview stays compatible)
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader(
      'Permissions-Policy',
      'camera=(), microphone=(), geolocation=()'
    );
    next();
  });

  app.use('/api', express.json({ limit: '3mb' }));
  app.use('/api', loadAuthContext);
  app.use('/api', requireCsrfProtection);

  // Serve verified user avatar uploads safely with path traversal confinement
  app.get('/api/uploads/avatars/:filename', (req: Request, res: Response) => {
    const fileName = path.basename(req.params.filename || '');
    if (!/^[0-9a-f-]+\.(png|jpg|webp)$/i.test(fileName)) {
      res.status(404).end();
      return;
    }

    const resolved = path.resolve(AVATAR_UPLOAD_DIR, fileName);
    if (
      !resolved.startsWith(AVATAR_UPLOAD_DIR + path.sep) ||
      !fs.existsSync(resolved)
    ) {
      res.status(404).end();
      return;
    }

    const ext = path.extname(fileName).toLowerCase();
    const contentType =
      ext === '.png'
        ? 'image/png'
        : ext === '.webp'
          ? 'image/webp'
          : 'image/jpeg';

    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Security-Policy', "default-src 'none'");
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.sendFile(resolved);
  });

  app.use('/api/auth', authRouter);
  app.use('/api/account', accountRouter);
  app.use('/api/admin', adminRouter);
  app.use('/api', contentRouter);

  // Structured API error handler (prevents leaking stack traces in responses)
  app.use(
    '/api',
    (err: Error, _req: Request, res: Response, _next: NextFunction) => {
      console.error('[API Error]', err.message);
      res.status(500).json({
        error: 'An unexpected server error occurred. Please try again.',
      });
    }
  );

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.info(`Truth & Faith server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Truth & Faith server:', err);
  process.exit(1);
});
