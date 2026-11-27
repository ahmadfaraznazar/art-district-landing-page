"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import {
  LocationSearch,
  type LocationSuggestion,
} from "@/components/atoms/LocationSearch";
import { cn } from "@/lib/utils";
import { Link2, Loader2, MapPin, X } from "lucide-react";
import { reverseGeocodeGoogle } from "@/lib/googleMaps";
import type { GeofenceCircle } from "./MapCanvas";

// Google Maps touches `window` on load, so the canvas is client-only.
const MapCanvas = dynamic(() => import("./MapCanvas").then((m) => m.MapCanvas), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-[#FBFAF7] text-[13px] text-slate">
      <Loader2 size={18} className="mr-2 animate-spin text-gold-deep" aria-hidden="true" />
      Loading map…
    </div>
  ),
});

export interface LocationSelection {
  label: string;
  link: string;
  lat: number;
  lng: number;
}

interface LocationPickerProps {
  /** The committed selection. Drives the pin. */
  value?: LocationSelection;
  /** Seeds the search box, for a stored label with no coordinates yet. */
  defaultLabel?: string;
  onChange: (selection: LocationSelection) => void;
  /** Fired when the search box is cleared, so the caller can drop the pin. */
  onClear?: () => void;
  placeholder?: string;
  /** Height of the map frame. Any Tailwind height class. */
  mapClassName?: string;
  disabled?: boolean;
  className?: string;
  /** Optional geofence radius in meters to visualize as a boundary circle */
  radiusMeters?: number;
  /** Allow clicking map to set/move pin (default true) */
  allowPinDrop?: boolean;
}

const DEFAULT_CENTER: [number, number] = [25.2048, 55.2708];
const SELECTED_ZOOM = 16;
const DEFAULT_ZOOM = 12;

function buildLink(label: string, lat: number, lng: number): string {
  const query = encodeURIComponent(label || `${lat},${lng}`);
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}

function toSelection(suggestion: LocationSuggestion): LocationSelection {
  return {
    label: suggestion.label,
    lat: suggestion.lat,
    lng: suggestion.lng,
    link: buildLink(suggestion.label, suggestion.lat, suggestion.lng),
  };
}

async function reverseGeocode(lat: number, lng: number): Promise<string | null> {
  const googleAddress = await reverseGeocodeGoogle(lat, lng);
  if (googleAddress) return googleAddress;

  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`,
    );
    if (!res.ok) return null;
    const data: unknown = await res.json();
    if (
      data &&
      typeof data === "object" &&
      "display_name" in data &&
      typeof (data as { display_name: unknown }).display_name === "string"
    ) {
      return (data as { display_name: string }).display_name;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Location search coupled to a Google Map: type a place or business name, pick it,
 * and the pin drops on the map. Clicking anywhere on the map or dragging the pin
 * updates coordinates and reverse-geocodes with Google Maps.
 */
function LocationPicker({
  value,
  defaultLabel = "",
  onChange,
  onClear,
  placeholder = "Search a location, office or building, e.g. AX Premium Properties",
  mapClassName = "h-56",
  disabled = false,
  className,
  radiusMeters,
  allowPinDrop = true,
}: LocationPickerProps) {
  const [currentZoom, setCurrentZoom] = useState(value ? SELECTED_ZOOM : DEFAULT_ZOOM);

  const handleSelect = (suggestion: LocationSuggestion) => {
    setCurrentZoom(SELECTED_ZOOM);
    onChange(toSelection(suggestion));
  };

  const handleQueryChange = (query: string) => {
    if (query.trim() === "" && onClear) {
      onClear();
    }
  };

  const handleMoveEnd = async (position: [number, number]) => {
    if (disabled) return;
    const [lat, lng] = position;
    const fallbackLabel = `Pinned (${lat.toFixed(5)}, ${lng.toFixed(5)})`;
    const label = value?.label && !value.label.startsWith("Pinned (") ? value.label : fallbackLabel;

    onChange({
      label,
      lat,
      lng,
      link: buildLink(label, lat, lng),
    });

    const detailed = await reverseGeocode(lat, lng);
    if (detailed) {
      onChange({
        label: detailed,
        lat,
        lng,
        link: buildLink(detailed, lat, lng),
      });
    }
  };

  const handleMapClick = async (position: [number, number]) => {
    if (disabled || !allowPinDrop) return;
    const [lat, lng] = position;
    const fallbackLabel = `Pinned (${lat.toFixed(5)}, ${lng.toFixed(5)})`;
    const label = value?.label && !value.label.startsWith("Pinned (") ? value.label : fallbackLabel;

    onChange({
      label,
      lat,
      lng,
      link: buildLink(label, lat, lng),
    });

    const detailed = await reverseGeocode(lat, lng);
    if (detailed) {
      onChange({
        label: detailed,
        lat,
        lng,
        link: buildLink(detailed, lat, lng),
      });
    }
  };

  const geofenceCircle: GeofenceCircle | undefined =
    value && radiusMeters && radiusMeters > 0
      ? {
          center: [value.lat, value.lng],
          radiusMeters,
        }
      : undefined;

  return (
    <div className={cn("space-y-2", className)}>
      <LocationSearch
        defaultLabel={defaultLabel}
        onSelect={handleSelect}
        onQueryChange={handleQueryChange}
        placeholder={placeholder}
        disabled={disabled}
      />

      <div
        className={cn(
          "relative z-0 overflow-hidden rounded-[12px] border border-line bg-[#FBFAF7]",
          mapClassName,
        )}
      >
        <MapCanvas
          position={value ? [value.lat, value.lng] : DEFAULT_CENTER}
          zoom={currentZoom}
          label={value?.label}
          draggable={Boolean(value) && !disabled}
          showMarker={Boolean(value)}
          geofence={geofenceCircle}
          onMoveEnd={handleMoveEnd}
          onClick={!disabled && allowPinDrop ? handleMapClick : undefined}
        />
      </div>

      {value && (
        <div className="flex items-start gap-2 rounded-[8px] border border-line bg-gold-bg/40 p-2.5">
          <MapPin
            size={14}
            className="mt-0.5 shrink-0 text-gold-deep"
            aria-hidden="true"
          />
          <div className="min-w-0 flex-1 text-xs">
            <p className="truncate font-medium text-ink">
              {value.label}
            </p>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px] text-slate font-medium">
              <span>{value.lat.toFixed(5)}, {value.lng.toFixed(5)}</span>
              {radiusMeters ? (
                <>
                  <span className="text-slate-300">•</span>
                  <span className="font-sans font-medium text-navy-deep">Radius: {radiusMeters}m</span>
                </>
              ) : null}
            </div>
            <div className="mt-1 flex items-center gap-3">
              <a
                href={value.link}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[11.5px] text-gold-deep hover:underline"
              >
                <Link2 size={11} aria-hidden="true" /> Open in Google Maps
              </a>
              <span className="text-[11px] text-slate-500 font-sans italic">
                (Click map or drag pin to adjust)
              </span>
            </div>
          </div>
          {!disabled && onClear && (
            <button
              type="button"
              onClick={() => onClear()}
              className="mt-0.5 shrink-0 cursor-pointer p-1 text-slate transition-colors hover:text-gold-deep"
              aria-label="Clear selected location"
            >
              <X size={13} />
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export { LocationPicker, type LocationPickerProps };
