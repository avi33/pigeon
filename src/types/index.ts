// ── Core Data Models ──

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface User {
  id: string;
  username: string;
  displayName: string;
  location: Coordinates;
  avatarUrl?: string;
  createdAt: number;
}

// ── Birds ──

export type BirdId =
  | 'peregrine_falcon'
  | 'homing_pigeon'
  | 'albatross'
  | 'ostrich'
  | 'barn_swallow';

export interface Bird {
  id: BirdId;
  name: string;          // 'Homing Pigeon'
  emoji: string;
  baseSpeedKmh: number;  // cruising speed, before variance
  tagline: string;
}

export type PigeonStatus =
  | 'preparing'   // message queued, pigeon not yet launched
  | 'in_flight'   // pigeon is flying
  | 'delivered'   // arrived safely
  | 'lost';       // pigeon got lost (0.2% chance)

export interface PigeonFlight {
  id: string;
  senderId: string;
  recipientId: string;
  message: string;
  senderLocation: Coordinates;
  recipientLocation: Coordinates;
  distanceKm: number;
  baseSpeedKmh: number;       // the species' cruising speed
  actualSpeedKmh: number;     // after ±25% variance
  departedAt: number;         // timestamp
  estimatedArrivalAt: number; // timestamp
  status: PigeonStatus;
  pigeonName: string;      // the individual bird — 'Cornelius'
  birdId: BirdId;          // the species — sets baseSpeedKmh
  createdAt: number;
}

export interface Conversation {
  id: string;
  participants: string[];      // user IDs
  lastMessage?: string;
  lastMessageAt?: number;
  unreadCount: number;
}

export interface FlockMember {
  userId: string;
  username: string;
  displayName: string;
  addedAt: number;
  status: 'pending' | 'accepted';
}

// ── Navigation Types ──

export type RootTabParamList = {
  Aviary: undefined;
  Send: undefined;
  Map: undefined;
  Flock: undefined;
};

export type RootStackParamList = {
  Main: undefined;
  Conversation: { conversationId: string; recipientName: string };
  FlightTracker: { flightId: string };
};
