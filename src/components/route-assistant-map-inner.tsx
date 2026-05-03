"use client";

import { MapContainer, Polyline, TileLayer, Tooltip, CircleMarker } from "react-leaflet";
import type { LatLngExpression } from "leaflet";
import type { ItineraryStop } from "@/lib/auth";

type RoutePoint = {
  id: number;
  label: string;
  dayNumber: number;
  timeSlot: string;
  area: string;
  safetyNote: string;
  position: LatLngExpression;
};

const cityCenters: Record<string, [number, number]> = {
  tokyo: [35.6762, 139.6503],
  seoul: [37.5665, 126.978],
  bangkok: [13.7563, 100.5018],
  paris: [48.8566, 2.3522],
  singapore: [1.3521, 103.8198],
  dubai: [25.2048, 55.2708],
  london: [51.5072, -0.1276],
  delhi: [28.6139, 77.209],
};

const areaOffsets: Record<string, [number, number]> = {
  shibuya: [0.004, -0.01],
  taito: [0.03, 0.09],
  sumida: [0.035, 0.11],
  koto: [0.012, 0.145],
  bunkyo: [0.026, 0.045],
  "central district": [0, 0],
  "evening zone": [0.013, 0.028],
};

export function RouteAssistantMapInner({
  destination,
  itinerary,
}: {
  destination: string;
  itinerary: ItineraryStop[];
}) {
  const points = buildRoutePoints(destination, itinerary);
  const center = points[0]?.position ?? cityCenters[destination.toLowerCase()] ?? [20, 0];
  const googleDirectionsHref = buildDirectionsHref(points);

  return (
    <div className="space-y-4">
      <div className="h-[360px] overflow-hidden rounded-[24px] border border-[var(--line)]">
        <MapContainer center={center} zoom={12} scrollWheelZoom className="h-full w-full">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {points.length > 1 ? <Polyline positions={points.map((point) => point.position)} pathOptions={{ color: "#ef9f48", weight: 4 }} /> : null}
          {points.map((point, index) => (
            <CircleMarker
              key={point.id}
              center={point.position}
              pathOptions={{
                color: index === 0 ? "#ffb057" : "#214f6a",
                fillColor: index === 0 ? "#ffb057" : "#214f6a",
                fillOpacity: 0.9,
              }}
              radius={9}
            >
              <Tooltip direction="top" offset={[0, -8]} opacity={1}>
                <div className="max-w-56">
                  <div className="font-semibold">{point.label}</div>
                  <div>{point.area}</div>
                  <div>{point.timeSlot}</div>
                  <div>{point.safetyNote}</div>
                </div>
              </Tooltip>
            </CircleMarker>
          ))}
        </MapContainer>
      </div>

      <div className="surface-card flex items-center justify-between gap-4 rounded-[22px] px-4 py-4">
        <div>
          <div className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">Routing assistance</div>
          <div className="mt-2 text-sm text-[var(--copy)]">
            Follow the plotted stop order for the current itinerary and hand off to live directions when you are ready.
          </div>
        </div>
        <a
          className="primary-button text-center"
          href={googleDirectionsHref}
          rel="noreferrer"
          target="_blank"
        >
          Open directions
        </a>
      </div>
    </div>
  );
}

function buildRoutePoints(destination: string, itinerary: ItineraryStop[]): RoutePoint[] {
  const fallbackCenter = cityCenters[destination.toLowerCase()] ?? [35.6762, 139.6503];

  return itinerary.map((stop, index) => {
    const areaKey = stop.area.toLowerCase();
    const namedOffset =
      Object.entries(areaOffsets).find(([key]) => areaKey.includes(key))?.[1] ??
      [Math.sin(index + 1) * 0.018, Math.cos(index + 1) * 0.03];

    return {
      id: stop.id,
      label: stop.title,
      dayNumber: stop.dayNumber,
      timeSlot: stop.timeSlot,
      area: stop.area,
      safetyNote: stop.safetyNote,
      position: [fallbackCenter[0] + namedOffset[0], fallbackCenter[1] + namedOffset[1]],
    };
  });
}

function buildDirectionsHref(points: RoutePoint[]) {
  if (!points.length) {
    return "https://www.google.com/maps";
  }

  const origin = `${(points[0].position as [number, number])[0]},${(points[0].position as [number, number])[1]}`;
  const destination = `${(points[points.length - 1].position as [number, number])[0]},${(points[points.length - 1].position as [number, number])[1]}`;
  const waypoints = points
    .slice(1, -1)
    .map((point) => `${(point.position as [number, number])[0]},${(point.position as [number, number])[1]}`)
    .join("|");

  const params = new URLSearchParams({
    api: "1",
    travelmode: "walking",
    origin,
    destination,
  });

  if (waypoints) {
    params.set("waypoints", waypoints);
  }

  return `https://www.google.com/maps/dir/?${params.toString()}`;
}
