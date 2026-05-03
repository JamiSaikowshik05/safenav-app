"use client";

import dynamic from "next/dynamic";
import type { ItineraryStop } from "@/lib/auth";

const RouteAssistantMapInner = dynamic(
  () => import("@/components/route-assistant-map-inner").then((module) => module.RouteAssistantMapInner),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[360px] items-center justify-center rounded-[24px] bg-[rgba(255,255,255,0.7)] text-sm text-[var(--muted)]">
        Loading route map...
      </div>
    ),
  },
);

export function RouteAssistantMap({
  destination,
  itinerary,
}: {
  destination: string;
  itinerary: ItineraryStop[];
}) {
  return <RouteAssistantMapInner destination={destination} itinerary={itinerary} />;
}
