import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { MOCK_PROFILES } from './seed.js';

export class AppError extends Error {
  /**
   * @param {number} statusCode
   * @param {string} message
   * @param {string} code
   */
  constructor(statusCode, message, code) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
  }
}

/**
 * Strictly project only public profile attributes so server-only incoming likes
 * can never leak through any serializer or endpoint.
 * @param {Record<string, any>} row
 */
function serializeProfile(row) {
  return {
    id: row.id,
    name: row.name,
    age: row.age,
    photo: row.photo,
    bio: row.bio,
    location: row.location,
    interests: JSON.parse(row.interests),
  };
}

/**
 * Initialize a SQLite database connection and ensure schema exists.
 * @param {string} dbPath
 * @returns {DatabaseSync}
 */
export function createDatabase(dbPath) {
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }

  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec('PRAGMA busy_timeout = 5000;');
  if (dbPath !== ':memory:') {
    db.exec('PRAGMA journal_mode = WAL;');
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS profiles (
      id TEXT PRIMARY KEY,
      sort_order INTEGER NOT NULL,
      name TEXT NOT NULL,
      age INTEGER NOT NULL,
      photo TEXT NOT NULL,
      bio TEXT NOT NULL,
      location TEXT NOT NULL,
      interests TEXT NOT NULL
    );

    -- Server-only table: never exposed to clients unless a mutual match occurs.
    CREATE TABLE IF NOT EXISTS incoming_likes (
      profile_id TEXT PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS swipes (
      profile_id TEXT PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
      direction TEXT NOT NULL CHECK (direction IN ('like', 'pass')),
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS matches (
      profile_id TEXT PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
      matched_at TEXT NOT NULL
    );
  `);

  return db;
}

/**
 * Seed mock profiles and incoming likes.
 * By default only seeds when the profiles table is empty so existing swipes persist.
 * @param {DatabaseSync} db
 * @param {typeof MOCK_PROFILES} profiles
 * @param {{ reset?: boolean }} [options]
 */
export function seedDatabase(db, profiles = MOCK_PROFILES, { reset = false } = {}) {
  const existing = db.prepare('SELECT COUNT(*) AS count FROM profiles').get();
  if (!reset && existing.count > 0) {
    return;
  }

  db.exec('BEGIN IMMEDIATE');
  try {
    if (reset) {
      db.exec('DELETE FROM matches; DELETE FROM swipes; DELETE FROM incoming_likes; DELETE FROM profiles;');
    }

    const insertProfile = db.prepare(`
      INSERT INTO profiles (id, sort_order, name, age, photo, bio, location, interests)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertIncomingLike = db.prepare(`
      INSERT INTO incoming_likes (profile_id, created_at)
      VALUES (?, ?)
    `);

    const now = new Date().toISOString();
    profiles.forEach((profile, index) => {
      insertProfile.run(
        profile.id,
        index,
        profile.name,
        profile.age,
        profile.photo,
        profile.bio,
        profile.location,
        JSON.stringify(profile.interests),
      );
      if (profile.likedUser) {
        insertIncomingLike.run(profile.id, now);
      }
    });

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

/**
 * Return unswiped profiles in feed order without leaking incoming likes.
 * @param {DatabaseSync} db
 */
export function getFeed(db) {
  const rows = db
    .prepare(`
      SELECT p.id, p.name, p.age, p.photo, p.bio, p.location, p.interests
      FROM profiles p
      LEFT JOIN swipes s ON s.profile_id = p.id
      WHERE s.profile_id IS NULL
      ORDER BY p.sort_order ASC
    `)
    .all();

  return rows.map(serializeProfile);
}

/**
 * Record a user swipe ('like' or 'pass').
 * Only reveals an incoming like when both sides have liked each other.
 * @param {DatabaseSync} db
 * @param {{ profileId: string, direction: 'like' | 'pass' }} input
 */
export function recordSwipe(db, { profileId, direction }) {
  if (typeof profileId !== 'string' || !profileId.trim()) {
    throw new AppError(400, 'profileId must be a non-empty string', 'INVALID_PROFILE_ID');
  }
  if (direction !== 'like' && direction !== 'pass') {
    throw new AppError(400, "direction must be 'like' or 'pass'", 'INVALID_DIRECTION');
  }

  const normalizedProfileId = profileId.trim();

  db.exec('BEGIN IMMEDIATE');
  try {
    const profile = db
      .prepare('SELECT id, name, age, photo, bio, location, interests FROM profiles WHERE id = ?')
      .get(normalizedProfileId);

    if (!profile) {
      throw new AppError(404, 'Profile not found', 'PROFILE_NOT_FOUND');
    }

    const existingSwipe = db
      .prepare('SELECT profile_id FROM swipes WHERE profile_id = ?')
      .get(normalizedProfileId);

    if (existingSwipe) {
      throw new AppError(409, 'Profile has already been swiped on', 'ALREADY_SWIPED');
    }

    const timestamp = new Date().toISOString();
    db.prepare('INSERT INTO swipes (profile_id, direction, created_at) VALUES (?, ?, ?)').run(
      normalizedProfileId,
      direction,
      timestamp,
    );

    if (direction === 'pass') {
      db.exec('COMMIT');
      return { recorded: true, matched: false };
    }

    const incomingLike = db
      .prepare('SELECT profile_id FROM incoming_likes WHERE profile_id = ?')
      .get(normalizedProfileId);

    if (!incomingLike) {
      db.exec('COMMIT');
      return { recorded: true, matched: false };
    }

    db.prepare('INSERT INTO matches (profile_id, matched_at) VALUES (?, ?)').run(
      normalizedProfileId,
      timestamp,
    );
    db.exec('COMMIT');

    return {
      recorded: true,
      matched: true,
      match: {
        ...serializeProfile(profile),
        matchedAt: timestamp,
      },
    };
  } catch (err) {
    try {
      db.exec('ROLLBACK');
    } catch {
      // Ignore rollback errors if transaction was already closed
    }
    throw err;
  }
}

/**
 * Return all mutual matches sorted most-recent first.
 * @param {DatabaseSync} db
 */
export function getMatches(db) {
  const rows = db
    .prepare(`
      SELECT p.id, p.name, p.age, p.photo, p.bio, p.location, p.interests, m.matched_at
      FROM matches m
      INNER JOIN profiles p ON p.id = m.profile_id
      ORDER BY m.matched_at DESC, p.sort_order ASC
    `)
    .all();

  return rows.map((row) => ({
    ...serializeProfile(row),
    matchedAt: row.matched_at,
  }));
}
