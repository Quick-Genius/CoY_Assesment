export type SwipeDirection = 'like' | 'pass';

export interface Profile {
  id: string;
  name: string;
  age: number;
  photo: string;
  bio: string;
  location: string;
  interests: string[];
}

export interface MatchProfile extends Profile {
  matchedAt: string;
}

export interface FeedResponse {
  profiles: Profile[];
}

export interface MatchesResponse {
  matches: MatchProfile[];
}

export interface SwipeResponse {
  recorded: boolean;
  matched: boolean;
  match?: MatchProfile;
}
