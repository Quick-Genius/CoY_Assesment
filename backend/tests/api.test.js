import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { createDatabase, seedDatabase } from '../src/db.js';
import { MOCK_PROFILES } from '../src/seed.js';

const tempDirs = [];

function createTestServer() {
  const db = createDatabase(':memory:');
  seedDatabase(db, MOCK_PROFILES);
  const app = createApp(db);
  return { db, app };
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe('Coy Discover Backend API', () => {
  it('seeds at least 30 mock profiles and serves them on GET /feed without leaking incoming likes', async () => {
    const { db, app } = createTestServer();
    try {
      assert.ok(MOCK_PROFILES.length >= 30, 'expected at least 30 seeded profiles');
      assert.ok(
        MOCK_PROFILES.some((p) => p.likedUser === true),
        'expected some profiles to have pre-seeded incoming likes',
      );

      const res = await request(app).get('/feed').expect(200);
      assert.equal(res.body.profiles.length, MOCK_PROFILES.length);

      for (const profile of res.body.profiles) {
        assert.deepEqual(
          Object.keys(profile).sort(),
          ['age', 'bio', 'id', 'interests', 'location', 'name', 'photo'],
        );
        assert.equal(profile.likedUser, undefined);
        assert.equal(profile.hasLikedUser, undefined);
        assert.equal(profile.likedMe, undefined);
        assert.ok(Array.isArray(profile.interests) && profile.interests.length > 0);
      }
    } finally {
      db.close();
    }
  });

  it('never reveals incoming likes on pass or one-sided like, and only matches when mutual', async () => {
    const { db, app } = createTestServer();
    try {
      const likedMeProfiles = MOCK_PROFILES.filter((p) => p.likedUser);
      const didNotLikeMeProfiles = MOCK_PROFILES.filter((p) => !p.likedUser);

      // 1. Passing on someone who liked the user must NOT reveal it
      const secretAdmirerToPass = likedMeProfiles[0];
      const passRes = await request(app)
        .post('/swipe')
        .send({ profileId: secretAdmirerToPass.id, direction: 'pass' })
        .expect(200);
      assert.deepEqual(passRes.body, { recorded: true, matched: false });

      // 2. Liking someone who did NOT like the user must NOT match
      const nonMutual = didNotLikeMeProfiles[0];
      const nonMutualRes = await request(app)
        .post('/swipe')
        .send({ profileId: nonMutual.id, direction: 'like' })
        .expect(200);
      assert.deepEqual(nonMutualRes.body, { recorded: true, matched: false });

      // Matches must still be empty
      const emptyMatches = await request(app).get('/matches').expect(200);
      assert.deepEqual(emptyMatches.body.matches, []);

      // 3. Liking someone who DID like the user creates a mutual match
      const mutualProfile = likedMeProfiles[1];
      const matchRes = await request(app)
        .post('/swipe')
        .send({ profileId: mutualProfile.id, direction: 'like' })
        .expect(200);

      assert.equal(matchRes.body.recorded, true);
      assert.equal(matchRes.body.matched, true);
      assert.equal(matchRes.body.match.id, mutualProfile.id);
      assert.equal(matchRes.body.match.name, mutualProfile.name);
      assert.ok(typeof matchRes.body.match.matchedAt === 'string');

      const matchesRes = await request(app).get('/matches').expect(200);
      assert.equal(matchesRes.body.matches.length, 1);
      assert.equal(matchesRes.body.matches[0].id, mutualProfile.id);
      assert.equal(matchesRes.body.matches[0].likedUser, undefined);
    } finally {
      db.close();
    }
  });

  it('removes swiped profiles from GET /feed forever and rejects duplicate swipes', async () => {
    const { db, app } = createTestServer();
    try {
      const target = MOCK_PROFILES[0];
      await request(app)
        .post('/swipe')
        .send({ profileId: target.id, direction: 'pass' })
        .expect(200);

      const feedRes = await request(app).get('/feed').expect(200);
      assert.equal(feedRes.body.profiles.length, MOCK_PROFILES.length - 1);
      assert.equal(
        feedRes.body.profiles.some((p) => p.id === target.id),
        false,
      );

      // Duplicate swipe (even changing direction to 'like') must be rejected cleanly
      const dupRes = await request(app)
        .post('/swipe')
        .send({ profileId: target.id, direction: 'like' })
        .expect(409);
      assert.equal(dupRes.body.code, 'ALREADY_SWIPED');
    } finally {
      db.close();
    }
  });

  it('persists swipes and matches across database reopens (simulating server/page reloads)', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'coy-test-'));
    tempDirs.push(tmpDir);
    const dbPath = path.join(tmpDir, 'coy.db');

    const mutualTarget = MOCK_PROFILES.find((p) => p.likedUser);
    const passTarget = MOCK_PROFILES.find((p) => !p.likedUser);

    // First session
    const db1 = createDatabase(dbPath);
    seedDatabase(db1, MOCK_PROFILES);
    const app1 = createApp(db1);

    await request(app1)
      .post('/swipe')
      .send({ profileId: passTarget.id, direction: 'pass' })
      .expect(200);
    await request(app1)
      .post('/swipe')
      .send({ profileId: mutualTarget.id, direction: 'like' })
      .expect(200);
    db1.close();

    // Second session (reopen & call seedDatabase again as server startup does)
    const db2 = createDatabase(dbPath);
    seedDatabase(db2, MOCK_PROFILES);
    const app2 = createApp(db2);
    try {
      const feedRes = await request(app2).get('/feed').expect(200);
      assert.equal(feedRes.body.profiles.length, MOCK_PROFILES.length - 2);
      assert.equal(
        feedRes.body.profiles.some((p) => p.id === passTarget.id || p.id === mutualTarget.id),
        false,
      );

      const matchesRes = await request(app2).get('/matches').expect(200);
      assert.equal(matchesRes.body.matches.length, 1);
      assert.equal(matchesRes.body.matches[0].id, mutualTarget.id);
    } finally {
      db2.close();
    }
  });

  it('validates swipe payloads and unknown profiles cleanly', async () => {
    const { db, app } = createTestServer();
    try {
      await request(app)
        .post('/swipe')
        .send({ profileId: '', direction: 'like' })
        .expect(400);

      await request(app)
        .post('/swipe')
        .send({ profileId: 'p_01', direction: 'superlike' })
        .expect(400);

      await request(app)
        .post('/swipe')
        .send({ profileId: 'does_not_exist', direction: 'like' })
        .expect(404);

      await request(app)
        .post('/swipe')
        .set('Content-Type', 'application/json')
        .send('{bad json')
        .expect(400);

      await request(app).get('/unknown-route').expect(404);

      // Whitespace-padded profileId should trim and work cleanly
      const trimmedRes = await request(app)
        .post('/swipe')
        .send({ profileId: ' p_02 ', direction: 'like' })
        .expect(200);
      assert.equal(trimmedRes.body.matched, true);
    } finally {
      db.close();
    }
  });

  it('matches all and only pre-seeded incoming likes across full deck exhaustion', async () => {
    const { db, app } = createTestServer();
    try {
      const expectedMatchIds = MOCK_PROFILES.filter((p) => p.likedUser).map((p) => p.id);
      const observedMatches = [];

      for (const profile of MOCK_PROFILES) {
        const res = await request(app)
          .post('/swipe')
          .send({ profileId: profile.id, direction: 'like' })
          .expect(200);
        if (res.body.matched) {
          observedMatches.push(res.body.match.id);
        }
      }

      assert.deepEqual(observedMatches.sort(), expectedMatchIds.sort());

      const feedRes = await request(app).get('/feed').expect(200);
      assert.deepEqual(feedRes.body.profiles, []);

      const matchesRes = await request(app).get('/matches').expect(200);
      assert.deepEqual(
        matchesRes.body.matches.map((m) => m.id).sort(),
        expectedMatchIds.sort(),
      );
    } finally {
      db.close();
    }
  });
});
