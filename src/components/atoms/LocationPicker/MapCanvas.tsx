"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";
import {
  loadGoogleMaps,
  GOOGLE_MAPS_PIN_SVG,
  GOOGLE_MAPS_WARM_STYLE,
} from "@/lib/googleMaps";

export interface GeofenceCircle {
  /** Geofence centre — usually the office coordinates. */
  center: [number, number];
  radiusMeters: number;
}

export interface MapCanvasProps {
  position: [number, number];
  zoom: number;
  label?: string;
  draggable?: boolean;
  onMoveEnd?: (position: [number, number]) => void;
  /** Draws the target geofence radius as a translucent circle. */
  geofence?: GeofenceCircle;
  /** Draws the captured GPS accuracy as a tighter circle around the pin. */
  accuracyMeters?: number;
  className?: string;
  showMarker?: boolean;
  /** Callback when user clicks on the map to place or reposition the pin */
  onClick?: (position: [number, number]) => void;
}

export function MapCanvas({
  position,
  zoom,
  label,
  draggable = false,
  onMoveEnd,
  geofence,
  accuracyMeters,
  className,
  showMarker = true,
  onClick,
}: MapCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const markerRef = useRef<google.maps.Marker | null>(null);
  const geofenceCircleRef = useRef<google.maps.Circle | null>(null);
  const accuracyCircleRef = useRef<google.maps.Circle | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Keep references to latest callbacks so event listeners don't rebind
  const onMoveEndRef = useRef(onMoveEnd);
  const onClickRef = useRef(onClick);
  const initialCenterRef = useRef(position);
  const initialZoomRef = useRef(zoom);

  useEffect(() => {
    onMoveEndRef.current = onMoveEnd;
    onClickRef.current = onClick;
  });

  const [lat, lng] = position;

  // Initialize Google Maps instance
  useEffect(() => {
    let active = true;

    async function init() {
      try {
        const g = await loadGoogleMaps();
        if (!active || !containerRef.current) return;

        if (!mapInstanceRef.current) {
          const [initLat, initLng] = initialCenterRef.current;
          const map = new g.maps.Map(containerRef.current, {
            center: { lat: initLat, lng: initLng },
            zoom: initialZoomRef.current,
            styles: GOOGLE_MAPS_WARM_STYLE,
            mapTypeControl: false,
            streetViewControl: false,
            fullscreenControl: true,
            zoomControl: true,
            gestureHandling: "greedy", // Smooth responsive dragging
          });

          // Map click handler
          map.addListener("click", (e: google.maps.MapMouseEvent) => {
            if (e.latLng) {
              const clickedLat = e.latLng.lat();
              const clickedLng = e.latLng.lng();
              onClickRef.current?.([clickedLat, clickedLng]);
            }
          });

          mapInstanceRef.current = map;
        }

        setIsLoading(false);
      } catch (err) {
        if (active) {
          console.error("[MapCanvas] Failed to load Google Maps:", err);
          setLoadError(
            err instanceof Error ? err.message : "Failed to load Google Maps.",
          );
          setIsLoading(false);
        }
      }
    }

    void init();

    return () => {
      active = false;
    };
  }, []);

  // Update map center and zoom
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    const currentCenter = map.getCenter();
    const isDifferent =
      !currentCenter ||
      Math.abs(currentCenter.lat() - lat) > 0.00001 ||
      Math.abs(currentCenter.lng() - lng) > 0.00001;

    if (isDifferent) {
      map.panTo({ lat, lng });
    }
  }, [lat, lng]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    if (map.getZoom() !== zoom) {
      map.setZoom(zoom);
    }
  }, [zoom]);

  // Update or create Marker
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || typeof window === "undefined" || !window.google?.maps) return;

    if (!showMarker) {
      if (markerRef.current) {
        markerRef.current.setMap(null);
        markerRef.current = null;
      }
      return;
    }

    const pinIcon: google.maps.Icon = {
      url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(GOOGLE_MAPS_PIN_SVG)}`,
      scaledSize: new window.google.maps.Size(34, 42),
      anchor: new window.google.maps.Point(17, 42),
    };

    if (!markerRef.current) {
      const marker = new window.google.maps.Marker({
        position: { lat, lng },
        map,
        title: label,
        draggable,
        icon: pinIcon,
        animation: window.google.maps.Animation.DROP,
      });

      marker.addListener("dragend", (e: google.maps.MapMouseEvent) => {
        if (e.latLng) {
          onMoveEndRef.current?.([e.latLng.lat(), e.latLng.lng()]);
        }
      });

      markerRef.current = marker;
    } else {
      markerRef.current.setPosition({ lat, lng });
      markerRef.current.setDraggable(draggable);
      if (label) markerRef.current.setTitle(label);
    }
  }, [lat, lng, showMarker, draggable, label]);

  // Update Geofence Circle
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || typeof window === "undefined" || !window.google?.maps) return;

    if (!geofence) {
      if (geofenceCircleRef.current) {
        geofenceCircleRef.current.setMap(null);
        geofenceCircleRef.current = null;
      }
      return;
    }

    const circleOptions: google.maps.CircleOptions = {
      center: { lat: geofence.center[0], lng: geofence.center[1] },
      radius: geofence.radiusMeters,
      fillColor: "#C9A84C",
      fillOpacity: 0.16,
      strokeColor: "#C9A84C",
      strokeOpacity: 0.85,
      strokeWeight: 2,
      map,
    };

    if (!geofenceCircleRef.current) {
      geofenceCircleRef.current = new window.google.maps.Circle(circleOptions);
    } else {
      geofenceCircleRef.current.setOptions(circleOptions);
    }
  }, [geofence]);

  // Update GPS Accuracy Circle
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || typeof window === "undefined" || !window.google?.maps) return;

    if (!accuracyMeters) {
      if (accuracyCircleRef.current) {
        accuracyCircleRef.current.setMap(null);
        accuracyCircleRef.current = null;
      }
      return;
    }

    const circleOptions: google.maps.CircleOptions = {
      center: { lat, lng },
      radius: accuracyMeters,
      fillColor: "#2563EB",
      fillOpacity: 0.12,
      strokeColor: "#3B82F6",
      strokeOpacity: 0.75,
      strokeWeight: 1.5,
      map,
    };

    if (!accuracyCircleRef.current) {
      accuracyCircleRef.current = new window.google.maps.Circle(circleOptions);
    } else {
      accuracyCircleRef.current.setOptions(circleOptions);
    }
  }, [accuracyMeters, lat, lng]);

  // Trigger resize refresh
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    const timer = setTimeout(() => {
      google.maps.event.trigger(map, "resize");
    }, 150);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className={cn("relative h-full w-full overflow-hidden rounded-xl", className)}>
      <div ref={containerRef} className="h-full w-full" />

      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#FBFAF7]/90 text-[13px] text-slate z-10">
          <Loader2 size={20} className="mr-2 animate-spin text-gold-deep" aria-hidden="true" />
          Loading Google Map…
        </div>
      )}

      {loadError && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#FBFAF7] p-4 text-center text-[12.5px] text-red-600 z-10">
          <p className="font-semibold">Unable to load Google Maps</p>
          <p className="text-xs text-slate-500 mt-1">{loadError}</p>
        </div>
      )}
    </div>
  );
}
