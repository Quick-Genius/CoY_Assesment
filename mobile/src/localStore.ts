import AsyncStorage from '@react-native-async-storage/async-storage';
import { INCOMING_LIKE_IDS, SEED_PROFILES } from './seedProfiles';
import type {
  MatchProfile,
  Profile,
  SwipeDirection,
  SwipeResponse,
} from './types';

const STORAGE_KEY = '@coy_discover_local_v1';

interface StoredSwipe {
  direction: SwipeDirection;
  createdAt: string;
}

interface LocalStoreState {
  swipes: Record<string, StoredSwipe>;
  matches: MatchProfile[];
}

const EMPTY_STATE: LocalStoreState = {
  swipes: {},
  matches: [],
};

let writeQueue: Promise<unknown> = Promise.resolve();

function withLock<T>(fn: () => Promise<T>): Promise<T> {
  const next = writeQueue.then(fn, fn);
  writeQueue = next.catch(() => {});
  return next;
}

async function readState(): Promise<LocalStoreState> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return { swipes: {}, matches: [] };
    const parsed = JSON.parse(raw) as Partial<LocalStoreState>;
    return {
      swipes: parsed.swipes && typeof parsed.swipes === 'object' ? parsed.swipes : {},
      matches: Array.isArray(parsed.matches) ? parsed.matches : [],
    };
  } catch {
    return { ...EMPTY_STATE, swipes: {}, matches: [] };
  }
}

async function writeState(state: LocalStoreState): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export async function localGetFeed(): Promise<Profile[]> {
  const state = await readState();
  return SEED_PROFILES.filter((profile) => !state.swipes[profile.id]);
}

export async function localRecordSwipe(
  profileId: string,
  direction: SwipeDirection,
): Promise<SwipeResponse> {
  return withLock(async () => {
    const normalizedId = profileId.trim();
    const profile = SEED_PROFILES.find((p) => p.id === normalizedId);
    if (!profile) {
      const error = new Error('Profile not found') as Error & { code?: string; status?: number };
      error.code = 'PROFILE_NOT_FOUND';
      error.status = 404;
      throw error;
    }

    const state = await readState();
    if (state.swipes[normalizedId]) {
      const error = new Error('Profile has already been swiped on') as Error & {
        code?: string;
        status?: number;
      };
      error.code = 'ALREADY_SWIPED';
      error.status = 409;
      throw error;
    }

    const timestamp = new Date().toISOString();
    state.swipes[normalizedId] = { direction, createdAt: timestamp };

    if (direction === 'like' && INCOMING_LIKE_IDS.has(normalizedId)) {
      const match: MatchProfile = {
        ...profile,
        matchedAt: timestamp,
      };
      state.matches = [match, ...state.matches.filter((m) => m.id !== match.id)];
      await writeState(state);
      return {
        recorded: true,
        matched: true,
        match,
      };
    }

    await writeState(state);
    return {
      recorded: true,
      matched: false,
    };
  });
}

export async function localGetMatches(): Promise<MatchProfile[]> {
  const state = await readState();
  return state.matches;
}

export async function localResetStore(): Promise<void> {
  return withLock(async () => {
    await AsyncStorage.removeItem(STORAGE_KEY);
  });
}
