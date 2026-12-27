"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AttributionControl, LngLatBounds, Map as MapLibreMap, Marker, NavigationControl, setWorkerUrl } from "maplibre-gl";
import type { Coordinates } from "@/lib/map-location";

setWorkerUrl(new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).toString());

/** A free map of OpenStreetMap data. Another provider only needs another style address. */
const MAP_STYLE = process.env.NEXT_PUBLIC_MAP_STYLE_URL || "https://tiles.openfreemap.org/styles/bright";
const NIGERIA: [number, number, number, number] = [2, 3.5, 15.5, 14.5];
const STREET_ZOOM = 16;

const MapContext = createContext<MapLibreMap | null>(null);

export interface MapViewProps {
  /** Describes the map to people who can't see it. */
  label: string;
  /** Places that have to be visible. The map follows them until the user moves it. */
  points: Coordinates[];
  /** Where to start as long as there are no points. */
  start?: Coordinates;
  startZoom?: number;
  onTap?: (place: Coordinates) => void;
  className?: string;
  children?: React.ReactNode;
}

export default function MapView({ label, points, start = { latitude: 6.5244, longitude: 3.3792 }, startZoom = 10, onTap, className = "h-72", children }: MapViewProps) {
  const box = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<MapLibreMap | null>(null);
  const [isBroken, setIsBroken] = useState(false);
  const isMovedByUser = useRef(false);
  const first = useRef({ start, startZoom });
  const tap = useRef(onTap);
  useEffect(() => { tap.current = onTap; });

  useEffect(() => {
    let created: MapLibreMap;
    try {
      created = new MapLibreMap({
        container: box.current!,
        style: MAP_STYLE,
        center: [first.current.start.longitude, first.current.start.latitude],
        zoom: first.current.startZoom,
        maxBounds: NIGERIA,
        attributionControl: false,
        dragRotate: false,
        pitchWithRotate: false,
        cooperativeGestures: true, // One finger scrolls the page, two move the map
      });
    } catch {
      // For example a phone without WebGL
      queueMicrotask(() => setIsBroken(true));
      return;
    }
    created.touchZoomRotate.disableRotation();
    created.addControl(new AttributionControl({ compact: true }));
    created.addControl(new NavigationControl({ showCompass: false }), "top-right");
    let isLoaded = false;
    created.on("load", () => { isLoaded = true; setIsBroken(false); });
    created.on("error", () => { if (!isLoaded) setIsBroken(true); }); // Later errors are single pieces of the map
    created.on("click", ({ lngLat }) => tap.current?.({ latitude: lngLat.lat, longitude: lngLat.lng }));
    created.on("movestart", ({ originalEvent }) => { if (originalEvent) isMovedByUser.current = true; });
    queueMicrotask(() => setMap(created));
    return () => { setMap(null); created.remove(); };
  }, []);

  const places = points.map(({ latitude, longitude }) => `${longitude},${latitude}`).join(" ");
  useEffect(() => {
    if (!map || !places || isMovedByUser.current) return;
    const bounds = new LngLatBounds();
    for (const place of places.split(" ")) bounds.extend(place.split(",").map(Number) as [number, number]);
    map.fitBounds(bounds, { padding: 56, maxZoom: STREET_ZOOM });
  }, [map, places]);

  return (
    <div className={`relative overflow-hidden rounded-2xl border border-gray-200 dark:border-zinc-700 bg-gray-100 dark:bg-zinc-800 ${className}`}>
      <div ref={box} role="region" aria-label={label} className="absolute inset-0" />
      {isBroken && (
        <p role="status" className="absolute inset-0 flex items-center justify-center bg-gray-100 dark:bg-zinc-800 p-6 text-center text-[13px] text-gray-600 dark:text-gray-300">
          The map isn&apos;t available right now. Everything else works without it.
        </p>
      )}
      <MapContext.Provider value={map}>{map && children}</MapContext.Provider>
    </div>
  );
}

interface MapMarkerProps {
  place: Coordinates;
  children: React.ReactNode;
  /** Lets the user drag the marker. */
  onMove?: (place: Coordinates) => void;
  /** A pin points at its place with its lower end; anything else lies on top of it. */
  isPin?: boolean;
}

export function MapMarker({ place, children, onMove, isPin }: MapMarkerProps) {
  const map = useContext(MapContext);
  const [element] = useState(() => document.createElement("div"));
  const marker = useRef<Marker | null>(null);
  const move = useRef(onMove);
  useEffect(() => { move.current = onMove; });
  const isDraggable = !!onMove;
  const { latitude, longitude } = place;
  const position = useRef<[number, number]>([longitude, latitude]);

  useEffect(() => {
    if (!map) return;
    const created = new Marker({ element, anchor: isPin ? "bottom" : "center", draggable: isDraggable }).setLngLat(position.current).addTo(map);
    created.on("dragend", () => {
      const { lat, lng } = created.getLngLat();
      move.current?.({ latitude: lat, longitude: lng });
    });
    marker.current = created;
    return () => { created.remove(); };
  }, [map, element, isPin, isDraggable]);

  useEffect(() => {
    position.current = [longitude, latitude];
    marker.current?.setLngLat(position.current);
  }, [latitude, longitude]);

  return createPortal(children, element);
}
