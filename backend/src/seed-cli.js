import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createDatabase, seedDatabase } from './db.js';
import { MOCK_PROFILES } from './seed.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = process.env.DB_PATH ?? path.resolve(__dirname, '../data/coy.db');
const shouldReset = process.argv.includes('--reset');

const db = createDatabase(DB_PATH);
seedDatabase(db, MOCK_PROFILES, { reset: shouldReset });

console.log(
  shouldReset
    ? `Reset and seeded ${MOCK_PROFILES.length} profiles into ${DB_PATH}`
    : `Ensured ${MOCK_PROFILES.length} profiles are seeded in ${DB_PATH}`,
);
