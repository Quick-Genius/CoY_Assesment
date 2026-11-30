import Constants from 'expo-constants';
import { Platform } from 'react-native';
import {
  localGetFeed,
  localGetMatches,
  localRecordSwipe,
  localResetStore,
} from './localStore';
import type {
  FeedResponse,
  MatchesResponse,
  MatchProfile,
  Profile,
  SwipeDirection,
  SwipeResponse,
} from './types';

const API_PORT = 3001;
const REQUEST_TIMEOUT_MS = 3500;
const USE_REMOTE_API = process.env.EXPO_PUBLIC_USE_REMOTE_API === 'true';

/**
 * Resolve candidate remote backend base URLs when EXPO_PUBLIC_USE_REMOTE_API=true.
 */
function getCandidateBaseUrls(): string[] {
  const candidates: string[] = [];
  const envUrl = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/+$/, '');

  const hostUri =
    Constants.expoConfig?.hostUri ??
    (Constants as unknown as { manifest2?: { extra?: { expoClient?: { hostUri?: string } } } })
      .manifest2?.extra?.expoClient?.hostUri;

  if (hostUri) {
    const host = hostUri.split(':')[0];
    if (host && host !== 'localhost' && host !== '127.0.0.1') {
      candidates.push(`http://${host}:${API_PORT}`);
    }
  }

  if (Platform.OS === 'android') {
    candidates.push(`http://127.0.0.1:${API_PORT}`);
    if (envUrl) {
      candidates.push(envUrl);
    }
    candidates.push(`http://10.0.2.2:${API_PORT}`);
  } else {
    if (envUrl) {
      candidates.push(envUrl);
    }
    candidates.push(`http://localhost:${API_PORT}`);
  }

  return [...new Set(candidates)];
}

let resolvedBaseUrl: string | null = null;

async function fetchWithTimeout(url: string, init?: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, {
      ...init,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers ?? {}),
      },
    });
  } finally {
    clearTimeout(timer);
  }
}

async function requestRemoteJson<T>(path: string, init?: RequestInit): Promise<T> {
  const candidates = resolvedBaseUrl
    ? [resolvedBaseUrl, ...getCandidateBaseUrls().filter((u) => u !== resolvedBaseUrl)]
    : getCandidateBaseUrls();

  let response: Response | null = null;
  for (const baseUrl of candidates) {
    try {
      response = await fetchWithTimeout(`${baseUrl}${path}`, init);
      resolvedBaseUrl = baseUrl;
      break;
    } catch {
      if (resolvedBaseUrl === baseUrl) {
        resolvedBaseUrl = null;
      }
    }
  }

  if (!response) {
    throw new Error('Remote backend unreachable');
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      typeof data?.error === 'string'
        ? data.error
        : `Request failed with status ${response.status}`;
    const error = new Error(message) as Error & { code?: string; status?: number };
    error.code = data?.code;
    error.status = response.status;
    throw error;
  }

  return data as T;
}

export async function fetchFeed(): Promise<Profile[]> {
  if (USE_REMOTE_API) {
    const data = await requestRemoteJson<FeedResponse>('/feed');
    return data.profiles;
  }
  return localGetFeed();
}

export async function submitSwipe(
  profileId: string,
  direction: SwipeDirection,
): Promise<SwipeResponse> {
  if (USE_REMOTE_API) {
    return requestRemoteJson<SwipeResponse>('/swipe', {
      method: 'POST',
      body: JSON.stringify({ profileId, direction }),
    });
  }
  return localRecordSwipe(profileId, direction);
}

export async function fetchMatches(): Promise<MatchProfile[]> {
  if (USE_REMOTE_API) {
    const data = await requestRemoteJson<MatchesResponse>('/matches');
    return data.matches;
  }
  return localGetMatches();
}

export async function resetLocalDemo(): Promise<void> {
  await localResetStore();
}
