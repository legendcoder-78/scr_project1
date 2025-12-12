export interface User {
  id: string;
  name: string;
  location: string; // City, State/Province
  joinedDate: string;
  points: number;
  badges: string[];
}

export interface Tree {
  id: string;
  ownerId: string;
  lat: number;
  lng: number;
  nickname: string;
  species?: string;
  status: 'healthy' | 'needs_water' | 'needs_care';
  lastCareDate: string;
  imageUrl: string;
}

export interface CareLogEntry {
  id: string;
  treeId: string;
  action: 'watered' | 'fertilized' | 'pruned' | 'check-in' | 'other';
  date: string;
  notes?: string;
  photoUrl?: string;
}

export interface CareRequest {
  id: string;
  treeId: string;
  ownerId: string;
  ownerName: string;
  location: string;
  requestDate: string;
  status: 'open' | 'fulfilled';
  message: string;
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface ClimateReport {
  text: string;
  groundingLinks: GroundingSource[];
  timestamp: string;
}

export interface ForumReply {
  id: string;
  authorId: string;
  authorName: string;
  content: string;
  timestamp: string;
}

export interface ForumPost {
  id: string;
  authorId: string;
  authorName: string;
  location: string;
  category: 'care' | 'climate' | 'general';
  title: string;
  content: string;
  timestamp: string;
  replies: ForumReply[];
}
