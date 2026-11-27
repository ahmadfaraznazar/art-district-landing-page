"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Input } from "@/components/atoms/Input";
import { cn } from "@/lib/utils";
import { Loader2, MapPin, Search, X } from "lucide-react";
import { searchGooglePlaces } from "@/lib/googleMaps";

export interface LocationSuggestion {
  label: string;
  lat: number;
  lng: number;
}

interface LocationSearchProps {
  /** Controlled query text. Falls back to internal state when omitted. */
  value?: string;
  /** Seeds the box on mount, for a stored label that has no coordinates yet. */
  defaultLabel?: string;
  /** Fires on every keystroke, so callers can drop a now-stale selection. */
  onQueryChange?: (query: string) => void;
  onSelect: (suggestion: LocationSuggestion) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

const MIN_QUERY_LENGTH = 2;
const DEBOUNCE_MS = 350;
const RESULT_LIMIT = 5;

interface NominatimHit {
  display_name?: string;
  lat?: string;
  lon?: string;
}

interface PhotonFeature {
  geometry?: {
    coordinates?: [number, number]; // [lon, lat]
  };
  properties?: {
    name?: string;
    street?: string;
    housenumber?: string;
    locality?: string;
    district?: string;
    city?: string;
    state?: string;
    country?: string;
    postcode?: string;
  };
}

interface PhotonResponse {
  features?: PhotonFeature[];
}

function nominatimToSuggestion(hit: NominatimHit): LocationSuggestion | null {
  const lat = Number.parseFloat(hit.lat ?? "");
  const lng = Number.parseFloat(hit.lon ?? "");
  if (!hit.display_name || Number.isNaN(lat) || Number.isNaN(lng)) return null;
  return { label: hit.display_name, lat, lng };
}

function formatPhotonLabel(p?: PhotonFeature["properties"]): string {
  if (!p) return "";
  const parts: string[] = [];
  if (p.name) parts.push(p.name);

  const addressParts: string[] = [];
  if (p.housenumber && p.street) {
    addressParts.push(`${p.housenumber} ${p.street}`);
  } else if (p.street) {
    addressParts.push(p.street);
  }

  const locality = p.locality || p.district;
  if (locality && locality !== p.name && locality !== p.city) {
    addressParts.push(locality);
  }
  if (p.city && p.city !== p.name) {
    addressParts.push(p.city);
  }
  if (p.state && p.state !== p.city && p.state !== p.name) {
    addressParts.push(p.state);
  }
  if (p.country && p.country !== p.name) {
    addressParts.push(p.country);
  }

  const combined = [parts[0], ...addressParts].filter(Boolean);
  const deduped: string[] = [];
  for (const part of combined) {
    if (part && !deduped.includes(part)) {
      deduped.push(part);
    }
  }

  return deduped.join(", ");
}

function photonToSuggestion(feature: PhotonFeature): LocationSuggestion | null {
  const [lng, lat] = feature.geometry?.coordinates ?? [];
  if (lat === undefined || lng === undefined || Number.isNaN(lat) || Number.isNaN(lng)) {
    return null;
  }
  const label = formatPhotonLabel(feature.properties);
  if (!label) return null;
  return { label, lat, lng };
}

/**
 * Extracts coordinates from direct lat/lng inputs or Google Maps URLs.
 */
function parseDirectCoordinates(query: string): LocationSuggestion | null {
  const trimmed = query.trim();

  // Pattern 1: URL with @lat,lng (e.g. google.com/maps/place/.../@25.1889,55.2541,17z)
  const urlAtMatch = trimmed.match(/@(-?\d{1,2}(?:\.\d+)?),(-?\d{1,3}(?:\.\d+)?)/);
  if (urlAtMatch?.[1] && urlAtMatch?.[2]) {
    const lat = Number.parseFloat(urlAtMatch[1]);
    const lng = Number.parseFloat(urlAtMatch[2]);
    if (!Number.isNaN(lat) && !Number.isNaN(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
      return {
        label: `Coordinates (${lat.toFixed(5)}, ${lng.toFixed(5)})`,
        lat,
        lng,
      };
    }
  }

  // Pattern 2: URL with ?q=lat,lng or &ll=lat,lng or ?query=lat,lng
  const urlParamMatch = trimmed.match(/[?&](?:q|ll|query)=(-?\d{1,2}(?:\.\d+)?),(-?\d{1,3}(?:\.\d+)?)/);
  if (urlParamMatch?.[1] && urlParamMatch?.[2]) {
    const lat = Number.parseFloat(urlParamMatch[1]);
    const lng = Number.parseFloat(urlParamMatch[2]);
    if (!Number.isNaN(lat) && !Number.isNaN(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
      return {
        label: `Coordinates (${lat.toFixed(5)}, ${lng.toFixed(5)})`,
        lat,
        lng,
      };
    }
  }

  // Pattern 3: Direct lat, lng coordinate string like "25.1889, 55.2541"
  const rawCoordMatch = trimmed.match(/^([+-]?\d{1,2}(?:\.\d+)?)\s*[, ]\s*([+-]?\d{1,3}(?:\.\d+)?)$/);
  if (rawCoordMatch?.[1] && rawCoordMatch?.[2]) {
    const lat = Number.parseFloat(rawCoordMatch[1]);
    const lng = Number.parseFloat(rawCoordMatch[2]);
    if (!Number.isNaN(lat) && !Number.isNaN(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
      return {
        label: `Coordinates (${lat.toFixed(5)}, ${lng.toFixed(5)})`,
        lat,
        lng,
      };
    }
  }

  return null;
}

async function fetchSuggestions(
  query: string,
  signal: AbortSignal,
): Promise<LocationSuggestion[]> {
  const direct = parseDirectCoordinates(query);
  if (direct) {
    return [direct];
  }

  // 1. Google Places & Geocoder (Powered by Google Maps API key)
  try {
    const googleHits = await searchGooglePlaces(query);
    if (googleHits.length > 0) {
      return googleHits.slice(0, RESULT_LIMIT);
    }
  } catch (err) {
    if (signal.aborted) throw err;
    // On network or SDK issue, smoothly fallback
  }

  // 2. High-speed Fallback: Photon by Komoot
  try {
    const photonRes = await fetch(
      `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=${RESULT_LIMIT}&lat=25.2048&lon=55.2708`,
      { signal },
    );
    if (photonRes.ok) {
      const data = (await photonRes.json()) as PhotonResponse;
      if (Array.isArray(data.features) && data.features.length > 0) {
        const hits = data.features
          .map(photonToSuggestion)
          .filter((hit): hit is LocationSuggestion => hit !== null);
        if (hits.length > 0) {
          return hits;
        }
      }
    }
  } catch (err) {
    if (signal.aborted) throw err;
  }

  // 3. Automated Fallback: OpenStreetMap Nominatim
  const res = await fetch(
    `https://nominatim.openstreetmap.org/search?format=json&limit=${RESULT_LIMIT}&addressdetails=1&q=${encodeURIComponent(query)}`,
    { signal },
  );
  if (!res.ok) throw new Error(`Geocoding failed with ${res.status}`);
  const data: unknown = await res.json();
  if (!Array.isArray(data)) return [];
  return (data as NominatimHit[])
    .map(nominatimToSuggestion)
    .filter((hit): hit is LocationSuggestion => hit !== null);
}

/**
 * Typeahead over Photon (Komoot) with OSM Nominatim fallback and direct coordinate parsing.
 * Supports commercial buildings, offices, POIs, address strings, and pasted coordinates or Google Maps links.
 */
function LocationSearch({
  value: controlledValue,
  defaultLabel = "",
  onQueryChange,
  onSelect,
  placeholder = "Search location, building, or coordinates…",
  disabled = false,
  className,
}: LocationSearchProps) {
  const [internalValue, setInternalValue] = useState(defaultLabel);
  const [prevDefaultLabel, setPrevDefaultLabel] = useState(defaultLabel);
  if (prevDefaultLabel !== defaultLabel) {
    setPrevDefaultLabel(defaultLabel);
    if (defaultLabel !== undefined) {
      setInternalValue(defaultLabel);
    }
  }
  const value = controlledValue ?? internalValue;
  const [suggestions, setSuggestions] = useState<LocationSuggestion[]>([]);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [highlightIndex, setHighlightIndex] = useState(-1);

  const containerRef = useRef<HTMLDivElement | null>(null);
  /** Set when the box is filled by a pick, so the effect does not re-geocode it. */
  const ignoreQuery = useRef<string | null>(null);
  const listboxId = useId();

  /** Moves the text without telling the parent the user typed anything. */
  const setText = (next: string) => {
    if (controlledValue === undefined) setInternalValue(next);
  };

  const update = (next: string) => {
    setText(next);
    onQueryChange?.(next);
    if (next.trim().length >= MIN_QUERY_LENGTH) {
      setSearching(true);
      setError(null);
    } else {
      setSuggestions([]);
      setOpen(false);
      setSearching(false);
    }
  };

  useEffect(() => {
    if (ignoreQuery.current !== null && ignoreQuery.current === value) {
      ignoreQuery.current = null;
      return;
    }

    const q = value.trim();
    if (q.length < MIN_QUERY_LENGTH) return;

    // Direct coordinates or Google Maps links are resolved with 0 delay; text queries use debounce
    const direct = parseDirectCoordinates(q);
    const delay = direct ? 0 : DEBOUNCE_MS;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const hits = await fetchSuggestions(q, controller.signal);
        setSuggestions(hits);
        setHighlightIndex(hits.length > 0 ? 0 : -1);
        setOpen(hits.length > 0);
        if (hits.length === 0) setError("No locations found. Try refining your search.");
      } catch (err) {
        // An aborted request is the expected outcome of typing another character.
        if (controller.signal.aborted) return;
        setSuggestions([]);
        setError(
          err instanceof Error ? err.message : "Search failed. Please try again.",
        );
      } finally {
        if (!controller.signal.aborted) setSearching(false);
      }
    }, delay);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [value]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  /**
   * Picking a suggestion fills the box but is not a keystroke, so `onQueryChange`
   * stays silent — otherwise a parent clearing its selection on every query
   * change would wipe the pick it was just handed.
   */
  const choose = (suggestion: LocationSuggestion) => {
    ignoreQuery.current = suggestion.label;
    setText(suggestion.label);
    onSelect(suggestion);
    setSuggestions([]);
    setOpen(false);
    setHighlightIndex(-1);
    setSearching(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      setOpen(false);
      return;
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (suggestions.length === 0) return;
      e.preventDefault();
      setOpen(true);
      setHighlightIndex((i) =>
        e.key === "ArrowDown"
          ? Math.min(i + 1, suggestions.length - 1)
          : Math.max(i - 1, 0),
      );
      return;
    }
    if (e.key === "Enter") {
      const picked = suggestions[highlightIndex >= 0 ? highlightIndex : 0];
      if (open && picked) {
        e.preventDefault();
        choose(picked);
      }
    }
  };

  return (
    <div className={cn("space-y-1.5", className)}>
      <div ref={containerRef} className="relative">
        <Search
          size={16}
          strokeWidth={1.8}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate pointer-events-none"
          aria-hidden="true"
        />
        <Input
          value={value}
          disabled={disabled}
          role="combobox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-label="Search location"
          onChange={(e) => update(e.target.value)}
          onFocus={() => suggestions.length > 0 && setOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="pl-9 pr-9"
        />
        {searching ? (
          <Loader2
            size={16}
            className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-slate"
            aria-hidden="true"
          />
        ) : value ? (
          <button
            type="button"
            onClick={() => update("")}
            disabled={disabled}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 cursor-pointer text-slate hover:text-gold-deep transition-colors disabled:opacity-40"
            aria-label="Clear location search"
          >
            <X size={14} />
          </button>
        ) : null}

        {open && suggestions.length > 0 && (
          <ul
            id={listboxId}
            role="listbox"
            className="absolute left-0 right-0 top-full mt-1 z-50 max-h-64 overflow-auto rounded-[8px] border border-line bg-white py-1 shadow-lg"
          >
            {suggestions.map((s, i) => (
              <li
                key={`${s.lat},${s.lng},${i}`}
                role="option"
                aria-selected={i === highlightIndex}
                // Keep focus on the input so the blur never races the click.
                onMouseDown={(e) => e.preventDefault()}
                onMouseEnter={() => setHighlightIndex(i)}
                onClick={() => choose(s)}
                className={cn(
                  "flex cursor-pointer items-start gap-2 px-3 py-2 text-[12.5px] text-ink",
                  i === highlightIndex && "bg-canvas-subtle",
                )}
              >
                <MapPin
                  size={14}
                  className="mt-0.5 shrink-0 text-gold-deep"
                  aria-hidden="true"
                />
                <span className="min-w-0">{s.label}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {error && (
        <p role="alert" className="text-xs text-red">
          {error}
        </p>
      )}
    </div>
  );
}

export { LocationSearch, type LocationSearchProps };