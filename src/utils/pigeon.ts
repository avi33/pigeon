import { BirdId, Coordinates, PigeonFlight, PigeonStatus } from '../types';
import { DEFAULT_BIRD_ID, getBird } from './birds';

// ── Constants ──

const BASE_SPEED_KMH = 177;        // homing pigeon, 110 mph in km/h
const SPEED_VARIANCE = 0.25;        // ±25%
const LOST_PROBABILITY = 0.002;     // 0.2% chance pigeon gets lost
const EARTH_RADIUS_KM = 6371;

// Pigeon names pool — your birds deserve names
const PIGEON_NAMES = [
  'Cornelius', 'Beatrice', 'Winston', 'Pepper', 'Gus',
  'Henrietta', 'Bartholomew', 'Clover', 'Reginald', 'Mabel',
  'Theodore', 'Hazel', 'Archibald', 'Dotty', 'Montgomery',
  'Olive', 'Percival', 'Wren', 'Jasper', 'Fern',
  'Humphrey', 'Marigold', 'Chester', 'Rosie', 'Nigel',
  'Bramble', 'Pickles', 'Crumble', 'Biscuit', 'Pudding',
];

// ── Geo Calculations ──

/**
 * Haversine formula — calculates great-circle distance
 * between two points on Earth in kilometers.
 */
export function calculateDistanceKm(from: Coordinates, to: Coordinates): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;

  const dLat = toRad(to.latitude - from.latitude);
  const dLon = toRad(to.longitude - from.longitude);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(from.latitude)) *
    Math.cos(toRad(to.latitude)) *
    Math.sin(dLon / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
}

/**
 * Interpolate pigeon position along the great-circle path.
 * Returns coordinates for where the pigeon currently is,
 * given progress from 0 (departed) to 1 (arrived).
 */
export function interpolatePosition(
  from: Coordinates,
  to: Coordinates,
  progress: number
): Coordinates {
  const clampedProgress = Math.max(0, Math.min(1, progress));

  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const toDeg = (rad: number) => (rad * 180) / Math.PI;

  const lat1 = toRad(from.latitude);
  const lon1 = toRad(from.longitude);
  const lat2 = toRad(to.latitude);
  const lon2 = toRad(to.longitude);

  const d = calculateDistanceKm(from, to) / EARTH_RADIUS_KM;

  if (d < 0.00001) return from; // same location

  const a = Math.sin((1 - clampedProgress) * d) / Math.sin(d);
  const b = Math.sin(clampedProgress * d) / Math.sin(d);

  const x = a * Math.cos(lat1) * Math.cos(lon1) + b * Math.cos(lat2) * Math.cos(lon2);
  const y = a * Math.cos(lat1) * Math.sin(lon1) + b * Math.cos(lat2) * Math.sin(lon2);
  const z = a * Math.sin(lat1) + b * Math.sin(lat2);

  return {
    latitude: toDeg(Math.atan2(z, Math.sqrt(x * x + y * y))),
    longitude: toDeg(Math.atan2(y, x)),
  };
}

// ── Flight Mechanics ──

/** Apply ±25% random speed variance to a bird's cruising speed */
export function calculateActualSpeed(baseSpeedKmh: number = BASE_SPEED_KMH): number {
  const variance = 1 + (Math.random() * 2 - 1) * SPEED_VARIANCE;
  return Math.round(baseSpeedKmh * variance);
}

/** Determine if this pigeon gets lost */
export function rollForLostPigeon(): boolean {
  return Math.random() < LOST_PROBABILITY;
}

/** Random pigeon name */
export function getRandomPigeonName(): string {
  return PIGEON_NAMES[Math.floor(Math.random() * PIGEON_NAMES.length)];
}

/** Calculate estimated travel time in milliseconds */
export function calculateTravelTimeMs(distanceKm: number, speedKmh: number): number {
  const hours = distanceKm / speedKmh;
  return Math.round(hours * 60 * 60 * 1000);
}

/**
 * Create a new pigeon flight.
 * This is the main function — call it when sending a message.
 */
export function createFlight(
  senderId: string,
  recipientId: string,
  message: string,
  senderLocation: Coordinates,
  recipientLocation: Coordinates,
  birdId: BirdId = DEFAULT_BIRD_ID
): PigeonFlight {
  const bird = getBird(birdId);
  const distanceKm = calculateDistanceKm(senderLocation, recipientLocation);
  const actualSpeedKmh = calculateActualSpeed(bird.baseSpeedKmh);
  const travelTimeMs = calculateTravelTimeMs(distanceKm, actualSpeedKmh);
  const now = Date.now();
  const isLost = rollForLostPigeon();

  return {
    id: generateId(),
    senderId,
    recipientId,
    message,
    senderLocation,
    recipientLocation,
    distanceKm: Math.round(distanceKm * 10) / 10,
    baseSpeedKmh: bird.baseSpeedKmh,
    actualSpeedKmh,
    departedAt: now,
    estimatedArrivalAt: now + travelTimeMs,
    status: isLost ? 'lost' : 'in_flight',
    pigeonName: getRandomPigeonName(),
    birdId: bird.id,
    createdAt: now,
  };
}

/**
 * Get current flight status and progress.
 * Call this to update the UI / map tracker.
 */
export function getFlightProgress(flight: PigeonFlight): {
  progress: number;          // 0 to 1
  currentPosition: Coordinates;
  status: PigeonStatus;
  remainingMs: number;
  elapsedMs: number;
} {
  if (flight.status === 'lost') {
    // Lost pigeons freeze at a random progress point
    const lostProgress = Math.random() * 0.8 + 0.1;
    return {
      progress: lostProgress,
      currentPosition: interpolatePosition(
        flight.senderLocation,
        flight.recipientLocation,
        lostProgress
      ),
      status: 'lost',
      remainingMs: 0,
      elapsedMs: Date.now() - flight.departedAt,
    };
  }

  const now = Date.now();
  const totalDuration = flight.estimatedArrivalAt - flight.departedAt;
  const elapsed = now - flight.departedAt;
  const progress = Math.min(1, elapsed / totalDuration);

  const status: PigeonStatus = progress >= 1 ? 'delivered' : 'in_flight';

  return {
    progress,
    currentPosition: interpolatePosition(
      flight.senderLocation,
      flight.recipientLocation,
      progress
    ),
    status,
    remainingMs: Math.max(0, flight.estimatedArrivalAt - now),
    elapsedMs: elapsed,
  };
}

// ── Formatting Helpers ──

/** Format milliseconds into a human-readable duration */
export function formatDuration(ms: number): string {
  if (ms <= 0) return 'Arrived!';

  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) {
    const remainingHours = hours % 24;
    return `${days}d ${remainingHours}h`;
  }
  if (hours > 0) {
    const remainingMinutes = minutes % 60;
    return `${hours}h ${remainingMinutes}m`;
  }
  if (minutes > 0) {
    const remainingSeconds = seconds % 60;
    return `${minutes}m ${remainingSeconds}s`;
  }
  return `${seconds}s`;
}

/** Format distance */
export function formatDistance(km: number): string {
  if (km < 1) return `${Math.round(km * 1000)}m`;
  if (km < 100) return `${km.toFixed(1)} km`;
  return `${Math.round(km).toLocaleString()} km`;
}

/** Format speed */
export function formatSpeed(kmh: number): string {
  return `${kmh} km/h (${Math.round(kmh * 0.621)} mph)`;
}

// ── Utilities ──

function generateId(): string {
  return `flight_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}
