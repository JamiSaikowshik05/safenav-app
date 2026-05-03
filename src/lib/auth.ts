export type SessionUser = {
  id: number;
  fullName: string;
  email: string;
};

export type SafetyAlert = {
  id: number;
  city: string;
  title: string;
  severity: "low" | "medium" | "high";
  details: string;
};

export type TrustedService = {
  id: number;
  city: string;
  category: string;
  name: string;
  notes: string;
};

export type ItineraryStop = {
  id: number;
  dayNumber: number;
  title: string;
  timeSlot: string;
  area: string;
  notes: string;
  safetyNote: string;
};

export type Trip = {
  id: number;
  destination: string;
  durationDays: number;
  interests: string;
  budget: string;
  createdAt: string;
};

export type DashboardPayload = {
  user: SessionUser;
  stats: {
    tripsPlanned: number;
    safetyAlerts: number;
    trustedServices: number;
    nextDestination: string;
  };
  trips: Trip[];
  itinerary: ItineraryStop[];
  alerts: SafetyAlert[];
  services: TrustedService[];
};
