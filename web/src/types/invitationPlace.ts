/**
 * The structured place behind an invitation's location, captured from the
 * OpenStreetMap (Nominatim) suggestion the host picked. All free: no places API.
 * `imageUrl` is filled in by the server from the venue's website.
 */
export interface InvitationPlace {
  name?: string | null;
  address?: string | null;
  category?: string | null;
  lat: number;
  lon: number;
  osmType?: string | null;
  osmId?: string | null;
  website?: string | null;
  phone?: string | null;
  openingHours?: string | null;
  cuisine?: string | null;
  imageUrl?: string | null;
}

/** The GraphQL selection for a place, shared by the queries that read one. */
export const INVITATION_PLACE_FIELDS = `
  name
  address
  category
  lat
  lon
  osmType
  osmId
  website
  phone
  openingHours
  cuisine
  imageUrl
`;

/** What the mutations accept: the server fetches the image, and drops a stray `__typename`. */
export function toPlaceInput(place: InvitationPlace | null) {
  if (!place) return null;
  return {
    name: place.name ?? null,
    address: place.address ?? null,
    category: place.category ?? null,
    lat: place.lat,
    lon: place.lon,
    osmType: place.osmType ?? null,
    osmId: place.osmId ?? null,
    website: place.website ?? null,
    phone: place.phone ?? null,
    openingHours: place.openingHours ?? null,
    cuisine: place.cuisine ?? null,
  };
}

/** Free, keyless map links. Searching the full location text finds the business, not just a pin. */
export function mapsSearchUrl(location: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`;
}

export function mapsDirectionsUrl(location: string) {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(location)}`;
}

/** OpenStreetMap's own embeddable map, centered on the place with a marker. No key needed. */
export function osmEmbedUrl({ lat, lon }: Pick<InvitationPlace, 'lat' | 'lon'>) {
  const d = 0.004;
  const bbox = [lon - d, lat - d, lon + d, lat + d].map(n => n.toFixed(6)).join(',');
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lon}`;
}

/** OpenStreetMap tag values: "fast_food" → "Fast food", "american;italian" → "American, Italian" */
export function humanizeTag(value: string) {
  return value
    .split(';')
    .map(part => part.replace(/_+/g, ' ').trim())
    .filter(Boolean)
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join(', ');
}
