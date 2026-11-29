import cors from 'cors';
import express from 'express';
import { AppError, getFeed, getMatches, recordSwipe } from './db.js';

/**
 * Create the Express application wired to the provided SQLite database instance.
 * @param {import('node:sqlite').DatabaseSync} db
 */
export function createApp(db) {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get('/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/feed', (_req, res, next) => {
    try {
      const profiles = getFeed(db);
      res.json({ profiles });
    } catch (err) {
      next(err);
    }
  });

  app.post('/swipe', (req, res, next) => {
    try {
      const { profileId, direction } = req.body ?? {};
      const result = recordSwipe(db, { profileId, direction });
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  });

  app.get('/matches', (_req, res, next) => {
    try {
      const matches = getMatches(db);
      res.json({ matches });
    } catch (err) {
      next(err);
    }
  });

  app.use((_req, res) => {
    res.status(404).json({
      error: 'Route not found',
      code: 'NOT_FOUND',
    });
  });

  app.use((err, _req, res, _next) => {
    if (err instanceof AppError) {
      return res.status(err.statusCode).json({
        error: err.message,
        code: err.code,
      });
    }

    if (err?.type === 'entity.parse.failed') {
      return res.status(400).json({
        error: 'Invalid JSON request body',
        code: 'INVALID_JSON',
      });
    }

    console.error('Unhandled API error:', err);
    return res.status(500).json({
      error: 'Internal server error',
      code: 'INTERNAL_ERROR',
    });
  });

  return app;
}
