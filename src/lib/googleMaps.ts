/**
 * Singleton Google Maps JavaScript API loader and helpers.
 */

let googleMapsPromise: Promise<typeof google> | null = null;

export const GOOGLE_MAPS_API_KEY =
  process.env.NEXT_PUBLIC_GOOGLE_API_KEY ||
  process.env.REACT_APP_MAP_KEY ||
  "AIzaSyCudAjSbL3FEaxYJpvfKsgXqiTYshPiGP0";

/**
 * Ensures Google Maps JavaScript SDK is loaded once and cached.
 */
export function loadGoogleMaps(): Promise<typeof google> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Google Maps cannot load on server"));
  }

  if (window.google?.maps) {
    return Promise.resolve(window.google);
  }

  if (googleMapsPromise) {
    return googleMapsPromise;
  }

  googleMapsPromise = new Promise((resolve, reject) => {
    // Check if script element was already injected
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src*="maps.googleapis.com/maps/api/js"]',
    );
    if (existing) {
      if (window.google?.maps) {
        resolve(window.google);
        return;
      }
      existing.addEventListener("load", () => {
        if (window.google?.maps) resolve(window.google);
        else reject(new Error("Google Maps loaded without window.google.maps"));
      });
      existing.addEventListener("error", (err) => reject(err));
      return;
    }

    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(
      GOOGLE_MAPS_API_KEY,
    )}&libraries=places,geometry`;
    script.async = true;
    script.defer = true;

    script.onload = () => {
      if (window.google?.maps) {
        resolve(window.google);
      } else {
        reject(new Error("Google Maps loaded without window.google.maps"));
      }
    };

    script.onerror = (err) => {
      googleMapsPromise = null;
      reject(err);
    };

    document.head.appendChild(script);
  });

  return googleMapsPromise;
}

/**
 * Reverse geocodes [lat, lng] into a clean human-readable address via Google Maps Geocoder.
 */
export async function reverseGeocodeGoogle(
  lat: number,
  lng: number,
): Promise<string | null> {
  try {
    const g = await loadGoogleMaps();
    const geocoder = new g.maps.Geocoder();
    const response = await geocoder.geocode({
      location: { lat, lng },
    });

    if (response.results && response.results.length > 0) {
      return response.results[0]?.formatted_address ?? null;
    }
    return null;
  } catch (err) {
    console.warn("[googleMaps] Reverse geocode error:", err);
    return null;
  }
}

export interface GooglePlaceSuggestion {
  label: string;
  lat: number;
  lng: number;
}

/**
 * Searches places & addresses using Google Maps Places Autocomplete and Geocoder.
 */
export async function searchGooglePlaces(
  query: string,
): Promise<GooglePlaceSuggestion[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  try {
    const g = await loadGoogleMaps();
    const geocoder = new g.maps.Geocoder();

    // 1. Direct Geocode query (fast and accurate for specific addresses and businesses)
    const geocodePromise = geocoder.geocode({
      address: trimmed,
      region: "ae", // Bias toward UAE
    });

    // 2. Autocomplete predictions for rich POI matching
    const autocompleteService = new g.maps.places.AutocompleteService();
    const predictionsPromise = new Promise<google.maps.places.AutocompletePrediction[]>(
      (resolve) => {
        autocompleteService.getPlacePredictions(
          {
            input: trimmed,
            componentRestrictions: { country: "ae" }, // Prioritize UAE
          },
          (predictions, status) => {
            if (
              status === g.maps.places.PlacesServiceStatus.OK &&
              Array.isArray(predictions)
            ) {
              resolve(predictions);
            } else {
              // Try without country restriction for global searches
              autocompleteService.getPlacePredictions(
                { input: trimmed },
                (globalPreds, globalStatus) => {
                  if (
                    globalStatus === g.maps.places.PlacesServiceStatus.OK &&
                    Array.isArray(globalPreds)
                  ) {
                    resolve(globalPreds);
                  } else {
                    resolve([]);
                  }
                },
              );
            }
          },
        );
      },
    );

    const [geoResult, predictions] = await Promise.all([
      geocodePromise.catch(() => null),
      predictionsPromise.catch(() => []),
    ]);

    const suggestions: GooglePlaceSuggestion[] = [];
    const seenCoordinates = new Set<string>();

    // Add geocode direct matches first
    if (geoResult?.results) {
      for (const r of geoResult.results.slice(0, 3)) {
        const lat = r.geometry.location.lat();
        const lng = r.geometry.location.lng();
        const key = `${lat.toFixed(4)},${lng.toFixed(4)}`;
        if (!seenCoordinates.has(key)) {
          seenCoordinates.add(key);
          suggestions.push({
            label: r.formatted_address,
            lat,
            lng,
          });
        }
      }
    }

    // Geocode top place predictions to get their exact lat/lng
    const topPredictions = predictions.slice(0, 4);
    for (const pred of topPredictions) {
      try {
        const placeGeo = await geocoder.geocode({ placeId: pred.place_id });
        const first = placeGeo.results?.[0];
        if (first) {
          const lat = first.geometry.location.lat();
          const lng = first.geometry.location.lng();
          const key = `${lat.toFixed(4)},${lng.toFixed(4)}`;
          if (!seenCoordinates.has(key)) {
            seenCoordinates.add(key);
            suggestions.push({
              label: pred.description || first.formatted_address,
              lat,
              lng,
            });
          }
        }
      } catch {
        // Continue with other predictions
      }
    }

    return suggestions;
  } catch (err) {
    console.warn("[googleMaps] searchGooglePlaces error:", err);
    return [];
  }
}

/**
 * Custom luxury Gold / Navy marker SVG for Google Maps pin.
 */
export const GOOGLE_MAPS_PIN_SVG = `
  <svg width="34" height="42" viewBox="0 0 34 42" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M17 0C7.61116 0 0 7.61116 0 17C0 28.5 17 42 17 42C17 42 34 28.5 34 17C34 7.61116 26.3888 0 17 0Z" fill="#C9A84C"/>
    <path d="M17 1.5C8.49493 1.5 1.5 8.49493 1.5 17C1.5 26.8 15.6 39.4 17 40.6C18.4 39.4 32.5 26.8 32.5 17C32.5 8.49493 25.5051 1.5 17 1.5Z" stroke="#FFFFFF" stroke-width="2"/>
    <circle cx="17" cy="16" r="6" fill="#FFFFFF"/>
    <circle cx="17" cy="16" r="3" fill="#17212F"/>
  </svg>
`;

/**
 * Modern luxury enterprise map styling (subtle warm muted tones).
 */
export const GOOGLE_MAPS_WARM_STYLE: google.maps.MapTypeStyle[] = [
  {
    featureType: "administrative",
    elementType: "labels.text.fill",
    stylers: [{ color: "#444444" }],
  },
  {
    featureType: "landscape",
    elementType: "all",
    stylers: [{ color: "#f7f5f0" }],
  },
  {
    featureType: "poi",
    elementType: "all",
    stylers: [{ visibility: "on" }],
  },
  {
    featureType: "poi.business",
    elementType: "geometry.fill",
    stylers: [{ color: "#efebe1" }],
  },
  {
    featureType: "road",
    elementType: "all",
    stylers: [{ saturation: -10 }, { lightness: 20 }],
  },
  {
    featureType: "road.highway",
    elementType: "all",
    stylers: [{ visibility: "simplified" }],
  },
  {
    featureType: "road.highway",
    elementType: "geometry.fill",
    stylers: [{ color: "#e8dcbe" }],
  },
  {
    featureType: "road.arterial",
    elementType: "labels.icon",
    stylers: [{ visibility: "off" }],
  },
  {
    featureType: "transit",
    elementType: "all",
    stylers: [{ visibility: "off" }],
  },
  {
    featureType: "water",
    elementType: "all",
    stylers: [{ color: "#cadbe8" }, { visibility: "on" }],
  },
];
