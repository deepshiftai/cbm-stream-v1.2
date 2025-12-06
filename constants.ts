
import { Track, Playlist, CreatorStats, Notification, User, Report } from './types';

export const MOCK_TRACKS: Track[] = [
  {
    id: '1',
    title: 'Midnight City Vibes',
    artist: 'Lofi Dreamer',
    coverUrl: 'https://picsum.photos/300/300?random=1',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    duration: 372,
    category: 'Music',
    plays: 124050
  },
  {
    id: '2',
    title: 'The Future of AI',
    artist: 'Tech Talk Daily',
    coverUrl: 'https://picsum.photos/300/300?random=2',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    duration: 1840,
    category: 'Podcast',
    plays: 8900
  },
  {
    id: '3',
    title: 'Morning Motivation',
    artist: 'Sarah Jenkins',
    coverUrl: 'https://picsum.photos/300/300?random=3',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    duration: 600,
    category: 'Education',
    plays: 45000
  },
  {
    id: '4',
    title: 'Deep Focus Hz',
    artist: 'Brain Waves',
    coverUrl: 'https://picsum.photos/300/300?random=4',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
    duration: 2400,
    category: 'Music',
    plays: 3200
  },
  {
    id: '5',
    title: 'Startup Stories: Launch',
    artist: 'Venture Cap',
    coverUrl: 'https://picsum.photos/300/300?random=5',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
    duration: 1200,
    category: 'Podcast',
    plays: 15600
  },
  {
    id: '6',
    title: 'Sitya Loss (Tribute)',
    artist: 'Eddy Kenzo',
    coverUrl: 'https://picsum.photos/300/300?random=30',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    duration: 235,
    category: 'Ugandan Music',
    plays: 250000
  },
  {
    id: '7',
    title: 'Kampala Night Life',
    artist: 'DJ Shiru',
    coverUrl: 'https://picsum.photos/300/300?random=31',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3',
    duration: 198,
    category: 'Ugandan Music',
    plays: 18000
  },
  {
    id: '8',
    title: 'Atomic Habits',
    artist: 'James Clear',
    coverUrl: 'https://picsum.photos/300/300?random=32',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3',
    duration: 3600,
    category: 'Audiobooks',
    plays: 42000
  },
  {
    id: '9',
    title: 'The Great Gatsby',
    artist: 'F. Scott Fitzgerald',
    coverUrl: 'https://picsum.photos/300/300?random=33',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3',
    duration: 7200,
    category: 'Audiobooks',
    plays: 15000
  },
  {
    id: 'r1',
    title: 'Capital FM 91.3',
    artist: 'Kampala Live',
    coverUrl: 'https://picsum.photos/300/300?random=50',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3',
    duration: 99999, 
    category: 'Radio',
    plays: 540000
  },
  {
    id: 'r2',
    title: 'CBS FM 89.2',
    artist: 'Buganda Broadcasting',
    coverUrl: 'https://picsum.photos/300/300?random=51',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3',
    duration: 99999,
    category: 'Radio',
    plays: 320000
  },
  {
    id: 'r3',
    title: 'NXT Radio 106.1',
    artist: 'Next Media Services',
    coverUrl: 'https://picsum.photos/300/300?random=52',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-11.mp3',
    duration: 99999,
    category: 'Radio',
    plays: 120000
  }
];

export const MOCK_PLAYLISTS: Playlist[] = [
  { id: 'p1', name: 'Top Hits 2024', coverUrl: 'https://picsum.photos/300/300?random=10', trackCount: 50 },
  { id: 'p2', name: 'Coding Focus', coverUrl: 'https://picsum.photos/300/300?random=11', trackCount: 24 },
  { id: 'p3', name: 'Podcast Daily', coverUrl: 'https://picsum.photos/300/300?random=12', trackCount: 12 },
  { id: 'p4', name: 'Gym Motivation', coverUrl: 'https://picsum.photos/300/300?random=13', trackCount: 45 },
  { id: 'p5', name: 'Sleep Sounds', coverUrl: 'https://picsum.photos/300/300?random=14', trackCount: 8 },
  { id: 'p6', name: 'Indie Discoveries', coverUrl: 'https://picsum.photos/300/300?random=15', trackCount: 18 },
  { id: 'p7', name: 'Jazz Classics', coverUrl: 'https://picsum.photos/300/300?random=16', trackCount: 30 },
  { id: 'p8', name: 'Audiobooks: Sci-Fi', coverUrl: 'https://picsum.photos/300/300?random=17', trackCount: 5 },
  { id: 'p9', name: 'Road Trip Tunes', coverUrl: 'https://picsum.photos/300/300?random=18', trackCount: 62 },
  { id: 'p10', name: 'Sunday Morning', coverUrl: 'https://picsum.photos/300/300?random=19', trackCount: 20 },
  { id: 'p11', name: '80s Retro Mix', coverUrl: 'https://picsum.photos/300/300?random=20', trackCount: 85 },
  { id: 'p12', name: 'Meditation & Calm', coverUrl: 'https://picsum.photos/300/300?random=21', trackCount: 15 },
  { id: 'p13', name: 'Late Night Vibes', coverUrl: 'https://picsum.photos/300/300?random=22', trackCount: 42 },
  { id: 'p14', name: 'Acoustic Covers', coverUrl: 'https://picsum.photos/300/300?random=23', trackCount: 33 },
  { id: 'p15', name: 'Gaming Soundtrack', coverUrl: 'https://picsum.photos/300/300?random=24', trackCount: 55 },
  { id: 'p16', name: 'True Crime Podcasts', coverUrl: 'https://picsum.photos/300/300?random=25', trackCount: 10 },
  { id: 'p17', name: 'Summer Hits', coverUrl: 'https://picsum.photos/300/300?random=26', trackCount: 70 },
  { id: 'p18', name: 'Lo-Fi Study', coverUrl: 'https://picsum.photos/300/300?random=27', trackCount: 100 },
  { id: 'p19', name: 'Metal Essentials', coverUrl: 'https://picsum.photos/300/300?random=28', trackCount: 66 },
  { id: 'p20', name: 'R&B Soul', coverUrl: 'https://picsum.photos/300/300?random=29', trackCount: 28 },
];

export const CREATOR_STATS: CreatorStats = {
  totalPlays: 450200,
  followers: 12500,
  earnings: 3450.50,
  dailyPlays: [
    { day: 'Mon', plays: 4000 },
    { day: 'Tue', plays: 3000 },
    { day: 'Wed', plays: 5000 },
    { day: 'Thu', plays: 2780 },
    { day: 'Fri', plays: 1890 },
    { day: 'Sat', plays: 6390 },
    { day: 'Sun', plays: 8490 },
  ],
  demographics: [
    { name: '18-24', value: 35 },
    { name: '25-34', value: 45 },
    { name: '35-44', value: 15 },
    { name: '45+', value: 5 },
  ],
  locations: [
    { country: 'Nigeria', value: 40 },
    { country: 'Kenya', value: 25 },
    { country: 'Ghana', value: 15 },
    { country: 'South Africa', value: 10 },
    { country: 'Other', value: 10 },
  ]
};

export const CATEGORIES = ['All', 'Music', 'Podcast', 'Education', 'Radio', 'Ugandan Music', 'Audiobooks', 'Live'];

export const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: 'n1',
    type: 'episode',
    title: 'New Episode: AI Revolution',
    message: 'Tech Talk Daily released a new episode that you might like.',
    timestamp: '2 mins ago',
    read: false,
    relatedId: '2' 
  },
  {
    id: 'n2',
    type: 'recommendation',
    title: 'Weekly Discovery',
    message: 'We found 5 new tracks based on your listening history.',
    timestamp: '1 hour ago',
    read: false
  },
  {
    id: 'n3',
    type: 'playlist',
    title: 'Playlist Update',
    message: 'Sarah Jenkins added 3 tracks to "Coding Focus".',
    timestamp: '5 hours ago',
    read: true,
    relatedId: 'p2'
  },
  {
    id: 'n4',
    type: 'announcement',
    title: 'Platform Update',
    message: 'Dark mode is now enhanced! Check out the creator studio.',
    timestamp: '1 day ago',
    read: true
  },
  {
    id: 'n5',
    type: 'episode',
    title: 'Midnight City Vibes',
    message: 'Lofi Dreamer just went live!',
    timestamp: '2 days ago',
    read: true,
    relatedId: '1'
  }
];

export const MOCK_USERS: User[] = [
  { id: 'u1', name: 'Alice Freeman', role: 'free', avatarUrl: 'https://picsum.photos/100/100?random=90', status: 'active', joinedDate: '2023-01-15' },
  { id: 'u2', name: 'Bob Premium', role: 'premium', avatarUrl: 'https://picsum.photos/100/100?random=91', status: 'active', joinedDate: '2023-03-22' },
  { id: 'u3', name: 'Charlie Creator', role: 'creator', avatarUrl: 'https://picsum.photos/100/100?random=92', status: 'active', joinedDate: '2022-11-05' },
  { id: 'u4', name: 'Dave Admin', role: 'admin', avatarUrl: 'https://picsum.photos/100/100?random=93', status: 'active', joinedDate: '2022-08-30' },
  { id: 'u5', name: 'Eve Spammer', role: 'free', avatarUrl: 'https://picsum.photos/100/100?random=94', status: 'banned', joinedDate: '2024-02-10' },
];

export const CONTENT_REPORTS: Report[] = [
  { id: 'r1', targetId: '1', targetType: 'track', reason: 'Copyright Violation', reporterId: 'u2', status: 'pending', timestamp: '2024-03-10' },
  { id: 'r2', targetId: 'u5', targetType: 'user', reason: 'Spamming Comments', reporterId: 'u1', status: 'resolved', timestamp: '2024-03-08' },
  { id: 'r3', targetId: '4', targetType: 'track', reason: 'Inappropriate Content', reporterId: 'u3', status: 'dismissed', timestamp: '2024-03-01' },
];
