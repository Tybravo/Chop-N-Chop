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
  const [latitude, longitude] = [Number(match[1]), Number(match[2])];
  const isInNigeria = latitude >= NIGERIA.south && latitude <= NIGERIA.north && longitude >= NIGERIA.west && longitude <= NIGERIA.east;
  return isInNigeria ? { latitude, longitude } : null;
}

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
