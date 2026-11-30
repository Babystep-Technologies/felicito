import React, { useState } from 'react';
import { Clock, ExternalLink, Globe, MapPin, Navigation, Phone } from 'lucide-react';
import {
  type InvitationPlace,
  humanizeTag,
  mapsDirectionsUrl,
  mapsSearchUrl,
  osmEmbedUrl,
} from '@/types/invitationPlace';

interface LocationDetailsProps {
  location: string;
  place?: InvitationPlace | null;
}

const linkClass =
  'inline-flex items-center gap-1.5 text-sm font-semibold text-purple-700 underline-offset-2 hover:underline';

/**
 * The guest-facing location. Every location links to the map, typed-in ones included. A place the
 * host picked from the suggestions also gets a place card: its name and kind, a venue photo when we
 * found one, an OpenStreetMap embed, and its website/phone/hours. Everything here is free and keyless.
 */
const LocationDetails: React.FC<LocationDetailsProps> = ({ location, place }) => {
  const [imageFailed, setImageFailed] = useState(false);
  const kind = [place?.category, place?.cuisine]
    .filter((v): v is string => Boolean(v))
    .map(humanizeTag)
    .join(' · ');
  // A venue's display text starts with its name; drop it so the address line doesn't repeat it.
  const address =
    place?.name && location.startsWith(`${place.name}, `)
      ? location.slice(place.name.length + 2)
      : location;

  return (
    <div className="flex items-start gap-4">
      <div className="bg-gradient-to-br from-green-400 to-green-600 p-3 rounded-xl shrink-0">
        <MapPin className="w-6 h-6 text-white" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="font-semibold text-gray-600">Location</div>

        <a
          href={mapsSearchUrl(location)}
          target="_blank"
          rel="noopener noreferrer"
          className="group block hover:text-purple-700"
        >
          {place?.name ? (
            <>
              <span className="text-xl font-bold group-hover:underline">{place.name}</span>
              {kind && <span className="block text-sm font-medium text-gray-500">{kind}</span>}
              <span className="block text-base text-gray-700 break-words">{address}</span>
            </>
          ) : (
            <span className="text-xl font-bold break-words group-hover:underline">{location}</span>
          )}
        </a>

        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
          <a
            href={mapsSearchUrl(location)}
            target="_blank"
            rel="noopener noreferrer"
            className={linkClass}
          >
            <ExternalLink className="h-4 w-4" />
            Open in Maps
          </a>
          <a
            href={mapsDirectionsUrl(location)}
            target="_blank"
            rel="noopener noreferrer"
            className={linkClass}
          >
            <Navigation className="h-4 w-4" />
            Directions
          </a>
          {place?.website && (
            <a href={place.website} target="_blank" rel="noopener noreferrer" className={linkClass}>
              <Globe className="h-4 w-4" />
              Website
            </a>
          )}
          {place?.phone && (
            <a href={`tel:${place.phone.replace(/[^\d+]/g, '')}`} className={linkClass}>
              <Phone className="h-4 w-4" />
              {place.phone}
            </a>
          )}
        </div>

        {place?.openingHours && (
          <div className="mt-2 flex items-start gap-1.5 text-sm text-gray-600">
            <Clock className="mt-0.5 h-4 w-4 shrink-0" />
            <span className="break-words">{place.openingHours}</span>
          </div>
        )}

        {place && (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {place.imageUrl && !imageFailed && (
              <img
                src={place.imageUrl}
                alt={place.name ?? 'The venue'}
                loading="lazy"
                referrerPolicy="no-referrer"
                onError={() => setImageFailed(true)}
                className="h-48 w-full rounded-xl border-2 border-white object-cover shadow"
              />
            )}
            <iframe
              title={`Map of ${place.name ?? location}`}
              src={osmEmbedUrl(place)}
              loading="lazy"
              referrerPolicy="no-referrer"
              className={`h-48 w-full rounded-xl border-2 border-white shadow ${
                place.imageUrl && !imageFailed ? '' : 'sm:col-span-2'
              }`}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default LocationDetails;
