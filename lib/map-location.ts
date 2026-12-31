export interface Coordinates {
  latitude: number;
  longitude: number;
}

const COORDINATES = /^\(?\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*\)?$/;
const NIGERIA = { south: 4, north: 14, west: 2.5, east: 15 };

/** Reads "6.5244, 3.3792", as Google Maps copies it. Null if that isn't a place in Nigeria. */
export function parseCoordinates(text: string): Coordinates | null {
  const match = COORDINATES.exec(text.trim());
  if (!match) return null;
  const place = { latitude: Number(match[1]), longitude: Number(match[2]) };
  return isInNigeria(place) ? place : null;
}

export const isInNigeria = ({ latitude, longitude }: Coordinates) =>
  latitude >= NIGERIA.south && latitude <= NIGERIA.north && longitude >= NIGERIA.west && longitude <= NIGERIA.east;

/** Fails when the user refuses or the device doesn't know. */
export const currentPosition = () => new Promise<Coordinates>((resolve, reject) => {
  if (!navigator.geolocation) return reject(new Error("This device has no position"));
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => resolve({ latitude: coords.latitude, longitude: coords.longitude }),
    reject,
    { enableHighAccuracy: true, timeout: 15000 },
  );
});

type MaybeLocated = { latitude?: number | null; longitude?: number | null };

/** Null without a location. Hubs from before the location field were saved with 0, 0, a point in the sea. */
export function locationOf({ latitude, longitude }: MaybeLocated): Coordinates | null {
  if (latitude == null || longitude == null || (latitude === 0 && longitude === 0)) return null;
  return { latitude, longitude };
}

export function locationText(hub: MaybeLocated): string {
  const location = locationOf(hub);
  return location ? `${location.latitude}, ${location.longitude}` : "";
}

export const mapLink = ({ latitude, longitude }: Coordinates) =>
  `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;

/** A position with its age. Seconds instead of a time, because the clocks of phones are often wrong. */
export interface LivePosition extends Coordinates {
  secondsAgo: number;
}

export function seenAgo(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  if (minutes < 1) return "just now";
  return minutes === 1 ? "1 minute ago" : `${minutes} minutes ago`;
}
