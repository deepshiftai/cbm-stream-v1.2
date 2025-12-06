
export interface Track {
  id: string;
  title: string;
  artist: string;
  coverUrl: string;
  audioUrl: string; // In a real app, this would be a real URL. We will simulate.
  duration: number; // in seconds
  category: 'Music' | 'Podcast' | 'Education' | 'Radio' | 'Ugandan Music' | 'Audiobooks';
  plays: number;
}

export interface Playlist {
  id: string;
  name: string;
  coverUrl: string;
  trackCount: number;
}

export interface CreatorStats {
  totalPlays: number;
  followers: number;
  earnings: number;
  dailyPlays: { day: string; plays: number }[];
  demographics: { name: string; value: number }[];
  locations: { country: string; value: number }[];
}

export type ViewState = 'home' | 'search' | 'library' | 'creator' | 'admin';

export type RepeatMode = 'off' | 'all' | 'one';

export type NotificationType = 'episode' | 'announcement' | 'playlist' | 'recommendation';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  relatedId?: string;
}

export type UserRole = 'free' | 'premium' | 'creator' | 'admin';

export interface User {
  id: string;
  name: string;
  role: UserRole;
  avatarUrl: string;
  status: 'active' | 'banned' | 'pending';
  joinedDate: string;
}

export interface Report {
  id: string;
  targetId: string;
  targetType: 'track' | 'user' | 'comment';
  reason: string;
  reporterId: string;
  status: 'pending' | 'resolved' | 'dismissed';
  timestamp: string;
}
