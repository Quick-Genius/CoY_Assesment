import Constants from 'expo-constants';
import { Platform } from 'react-native';
import type {
  FeedResponse,
  MatchesResponse,
  Profile,
  MatchProfile,
  SwipeDirection,
  SwipeResponse,
} from './types';

const API_PORT = 3001;
const REQUEST_TIMEOUT_MS = 3500;

/**
 * Resolve candidate backend base URLs across iOS Simulator, Android Emulator,
 * physical devices (USB adb reverse + Wi-Fi LAN), and Expo Web.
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
    // Works on physical Android over `adb reverse tcp:3001 tcp:3001`
    candidates.push(`http://127.0.0.1:${API_PORT}`);
    if (envUrl) {
      candidates.push(envUrl);
    }
    // Standard Android Emulator host loopback
    candidates.push(`http://10.0.2.2:${API_PORT}`);
  } else {
    if (envUrl) {
      candidates.push(envUrl);
    }
    candidates.push(`http://localhost:${API_PORT}`);
  }

  return [...new Set(candidates)];
}

export function getApiBaseUrl(): string {
  return getCandidateBaseUrls()[0];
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

async function fetchWithFallback(path: string, init?: RequestInit): Promise<Response> {
  const candidates = resolvedBaseUrl
    ? [resolvedBaseUrl, ...getCandidateBaseUrls().filter((u) => u !== resolvedBaseUrl)]
    : getCandidateBaseUrls();

  for (const baseUrl of candidates) {
    try {
      const response = await fetchWithTimeout(`${baseUrl}${path}`, init);
      resolvedBaseUrl = baseUrl;
      return response;
    } catch {
      if (resolvedBaseUrl === baseUrl) {
        resolvedBaseUrl = null;
      }
    }
  }

  throw new Error(
    'Cannot reach Coy backend. Connect to the same Wi-Fi as your Mac or plug in USB.',
  );
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetchWithFallback(path, init);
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
  const data = await requestJson<FeedResponse>('/feed');
  return data.profiles;
}

export async function submitSwipe(
  profileId: string,
  direction: SwipeDirection,
): Promise<SwipeResponse> {
  return requestJson<SwipeResponse>('/swipe', {
    method: 'POST',
    body: JSON.stringify({ profileId, direction }),
  });
}

export async function fetchMatches(): Promise<MatchProfile[]> {
  const data = await requestJson<MatchesResponse>('/matches');
  return data.matches;
}
