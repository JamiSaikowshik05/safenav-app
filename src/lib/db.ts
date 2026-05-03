import { createHash, randomUUID } from "node:crypto";
import { DatabaseSync } from "node:sqlite";

const db = new DatabaseSync("data/safenav.db");

type DbUser = {
  id: string;
  full_name: string;
  email: string;
};

type CreateTripInput = {
  userId: string;
  destination: string;
  durationDays: number;
  interests: string;
  budget: string;
};

type StopTemplate = {
  area: string;
  title: string;
  notes: string;
  safetyNote: string;
  tags: string[];
  preferredTime?: "Morning" | "Afternoon" | "Evening";
};

type DestinationProfile = {
  aliases: string[];
  fallbackArea: string;
  safetyDefaults: string[];
  templates: StopTemplate[];
};

const destinationProfiles: DestinationProfile[] = [
  {
    aliases: ["tokyo"],
    fallbackArea: "Tokyo central district",
    safetyDefaults: [
      "Be careful with nightlife touts in entertainment lanes after dark.",
      "Keep transit cards and wallet secure in major station rush hours.",
    ],
    templates: [
      {
        area: "Shibuya",
        title: "Shibuya scramble and youth culture circuit",
        notes: "Blend flagship shopping, street style, and quick cafe stops in a compact walking zone.",
        safetyNote: "Ignore bar promoters and verify restaurant pricing before entering upper-floor venues.",
        tags: ["shopping", "nightlife", "culture", "city walks"],
        preferredTime: "Evening",
      },
      {
        area: "Asakusa",
        title: "Senso-ji and traditional craft streets",
        notes: "Good for temples, heritage lanes, and slow walking between local snack stalls.",
        safetyNote: "Temple approaches get crowded, so keep phones and wallets zipped.",
        tags: ["history", "culture", "temples", "photography"],
        preferredTime: "Morning",
      },
      {
        area: "Koto",
        title: "TeamLab and waterfront design afternoon",
        notes: "Works well for immersive art, indoor exhibits, and a smoother half-day pace.",
        safetyNote: "Pre-book timed tickets and avoid unofficial resale offers.",
        tags: ["art", "design", "museums", "family"],
        preferredTime: "Afternoon",
      },
      {
        area: "Shimokitazawa",
        title: "Vintage lanes and indie cafe crawl",
        notes: "Ideal for thrift stores, music corners, and relaxed local neighborhoods.",
        safetyNote: "Some small shops are cash-preferred, so carry only limited cash.",
        tags: ["cafes", "shopping", "music", "local"],
        preferredTime: "Afternoon",
      },
      {
        area: "Tsukiji",
        title: "Market breakfast and food-focused morning",
        notes: "Start early for seafood counters and compact food discovery with minimal backtracking.",
        safetyNote: "Expect queues and avoid carrying large luggage through market lanes.",
        tags: ["food", "markets", "local"],
        preferredTime: "Morning",
      },
      {
        area: "Yanaka",
        title: "Old Tokyo neighborhood walk",
        notes: "A quieter reset day with small galleries, neighborhood shrines, and slower travel pace.",
        safetyNote: "Residential lanes are calmer, but many shops close earlier than central areas.",
        tags: ["history", "photography", "local", "slow travel"],
      },
    ],
  },
  {
    aliases: ["seoul"],
    fallbackArea: "Seoul central district",
    safetyDefaults: [
      "Last train timing matters, so lock in your evening return plan early.",
      "Watch for steep side streets at night in busy nightlife neighborhoods.",
    ],
    templates: [
      {
        area: "Bukchon",
        title: "Hanok village and palace heritage route",
        notes: "Good for architecture, palace grounds, and scenic uphill walking between historical sites.",
        safetyNote: "Respect quiet residential zones and wear stable shoes on sloped alleys.",
        tags: ["history", "culture", "architecture", "photography"],
        preferredTime: "Morning",
      },
      {
        area: "Hongdae",
        title: "Indie culture, cafes, and street performance",
        notes: "Strong fit for music, youth culture, and late-day food and shopping energy.",
        safetyNote: "Crowds build fast after sunset, so pick a visible meeting point if traveling in a group.",
        tags: ["music", "cafes", "food", "nightlife", "shopping"],
        preferredTime: "Evening",
      },
      {
        area: "Insadong",
        title: "Tea houses and craft-focused cultural stroll",
        notes: "Compact route for galleries, gifts, and a softer cultural afternoon.",
        safetyNote: "Compare souvenir prices before buying near the busiest corners.",
        tags: ["culture", "shopping", "art", "cafes"],
        preferredTime: "Afternoon",
      },
      {
        area: "Yeouido",
        title: "Riverside break and skyline views",
        notes: "Balances a trip with open space, park time, and an easier commute rhythm.",
        safetyNote: "Riverside paths feel safer before late hours when foot traffic drops.",
        tags: ["parks", "photography", "family", "slow travel"],
        preferredTime: "Afternoon",
      },
      {
        area: "Myeongdong",
        title: "Beauty shopping and fast-moving food streets",
        notes: "Best for dense retail, snack hopping, and central access to other districts.",
        safetyNote: "Street cosmetics sales can feel pushy, so keep your route intentional.",
        tags: ["shopping", "food", "city walks"],
        preferredTime: "Evening",
      },
    ],
  },
  {
    aliases: ["paris"],
    fallbackArea: "Paris central district",
    safetyDefaults: [
      "Stay alert around crowded landmarks and metro transfers where distraction scams are common.",
      "Keep phones secure at cafe terraces near tourist-heavy corridors.",
    ],
    templates: [
      {
        area: "Le Marais",
        title: "Boutique streets and layered neighborhood walk",
        notes: "Good for design shops, galleries, and flexible cafe breaks between compact streets.",
        safetyNote: "Busy pedestrian pockets attract pickpockets, especially near transit exits.",
        tags: ["shopping", "design", "cafes", "art"],
        preferredTime: "Afternoon",
      },
      {
        area: "Latin Quarter",
        title: "Bookshops, heritage lanes, and riverside stops",
        notes: "Strong fit for literature, churches, and slow exploration close to central landmarks.",
        safetyNote: "Watch for petition and bracelet scams near major tourist routes.",
        tags: ["history", "culture", "architecture", "slow travel"],
        preferredTime: "Morning",
      },
      {
        area: "Montmartre",
        title: "Hilltop views and artist quarter route",
        notes: "Mixes city viewpoints, portrait squares, and romantic walking stretches.",
        safetyNote: "Avoid unauthorized street games or aggressive sellers on stair routes.",
        tags: ["photography", "art", "history", "romance"],
        preferredTime: "Evening",
      },
      {
        area: "7th arrondissement",
        title: "Monument corridor and museum pairing",
        notes: "Best for classic first-time Paris visuals with manageable walking connections.",
        safetyNote: "Stay cautious with valuables in lines and around dense viewing spots.",
        tags: ["museums", "history", "architecture", "photography"],
        preferredTime: "Morning",
      },
      {
        area: "Canal Saint-Martin",
        title: "Local cafes and canal-side unwinding",
        notes: "Adds a less tourist-heavy rhythm with food, local life, and water-edge strolling.",
        safetyNote: "Prefer well-lit return routes after dinner if staying elsewhere.",
        tags: ["food", "cafes", "local", "slow travel"],
        preferredTime: "Evening",
      },
    ],
  },
  {
    aliases: ["bangkok"],
    fallbackArea: "Bangkok central district",
    safetyDefaults: [
      "Clarify taxi meter use before departure and avoid unsolicited transport fixes.",
      "Heat and traffic can drain the day quickly, so keep neighborhoods clustered.",
    ],
    templates: [
      {
        area: "Rattanakosin",
        title: "Grand Palace and old-city temple route",
        notes: "Works well for first-time heritage sightseeing with closely grouped landmarks.",
        safetyNote: "Ignore anyone claiming a major temple is closed and redirecting you elsewhere.",
        tags: ["history", "culture", "temples", "photography"],
        preferredTime: "Morning",
      },
      {
        area: "Yaowarat",
        title: "Chinatown food evening",
        notes: "Perfect for dense street food exploration and vivid evening energy.",
        safetyNote: "Pick food stalls with visible turnover and keep bags close in tighter lanes.",
        tags: ["food", "markets", "nightlife", "local"],
        preferredTime: "Evening",
      },
      {
        area: "Sukhumvit",
        title: "Skytrain-linked shopping and dining corridor",
        notes: "Easy for mixing malls, cafes, and transport-friendly movement across the day.",
        safetyNote: "Watch for inflated tuk-tuk offers around the busiest intersections.",
        tags: ["shopping", "cafes", "food", "city walks"],
        preferredTime: "Afternoon",
      },
      {
        area: "Talad Noi",
        title: "Street art and riverside photo walk",
        notes: "A more character-rich route for murals, workshops, and local neighborhood texture.",
        safetyNote: "Some lanes are quieter midday, so keep navigation open while exploring side streets.",
        tags: ["art", "photography", "local", "design"],
        preferredTime: "Afternoon",
      },
      {
        area: "Chatuchak",
        title: "Market deep-dive and casual bargain circuit",
        notes: "Best reserved for shoppers and local-market explorers willing to browse in sections.",
        safetyNote: "Hydrate often and compare prices before impulse purchases.",
        tags: ["shopping", "markets", "food", "local"],
        preferredTime: "Morning",
      },
    ],
  },
];

export function hashPassword(password: string) {
  return createHash("sha256").update(password).digest("hex");
}

export async function getUserByEmail(email: string) {
  const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email.toLowerCase()) as any;
  if (!user) return undefined;
  return { id: String(user.id), full_name: user.full_name, email: user.email } as DbUser;
}

async function getUserWithPassword(email: string) {
  const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email.toLowerCase()) as any;
  if (!user) return undefined;
  return { id: String(user.id), full_name: user.full_name, email: user.email, password_hash: user.password_hash } as DbUser & { password_hash: string };
}

export async function createUser(input: { fullName: string; email: string; password: string }) {
  db.prepare("INSERT INTO users (full_name, email, password_hash) VALUES (?, ?, ?)").run(
    input.fullName,
    input.email.toLowerCase(),
    hashPassword(input.password)
  );
  return await getUserByEmail(input.email);
}

export async function createSession(userId: string) {
  const sessionId = randomUUID();
  db.prepare("INSERT INTO sessions (id, user_id) VALUES (?, ?)").run(sessionId, userId);
  return sessionId;
}

export async function deleteSession(sessionId: string) {
  db.prepare("DELETE FROM sessions WHERE id = ?").run(sessionId);
}

export async function getUserFromSession(sessionId?: string) {
  if (!sessionId) return null;
  const session = db.prepare("SELECT * FROM sessions WHERE id = ?").get(sessionId) as any;
  if (!session) return null;
  
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(session.user_id) as any;
  if (!user) return null;
  
  return {
    id: String(user.id),
    fullName: user.full_name,
    email: user.email,
  };
}

export async function verifyUser(email: string, password: string) {
  const user = await getUserWithPassword(email.toLowerCase());
  if (!user || user.password_hash !== hashPassword(password)) {
    return null;
  }
  return {
    id: String(user.id),
    fullName: user.full_name,
    email: user.email,
  };
}

export async function listTrips(userId: string) {
  const trips = db.prepare("SELECT * FROM trips WHERE user_id = ? ORDER BY created_at DESC").all(userId) as any[];
  return trips.map(t => ({
    id: String(t.id),
    destination: t.destination,
    durationDays: t.duration_days,
    interests: t.interests,
    budget: t.budget,
    createdAt: t.created_at,
  }));
}

export async function listItineraryStops(userId: string, tripId?: string) {
  if (tripId) {
    const days = db.prepare("SELECT * FROM itinerary_days WHERE trip_id = ? ORDER BY day_number ASC, id ASC").all(tripId) as any[];
    return days.map(d => ({
      id: String(d.id),
      dayNumber: d.day_number,
      title: d.title,
      timeSlot: d.time_slot,
      area: d.area,
      notes: d.notes,
      safetyNote: d.safety_note,
    }));
  }

  const trips = db.prepare("SELECT id FROM trips WHERE user_id = ? ORDER BY created_at DESC").all(userId) as any[];
  const tripIds = trips.map(t => t.id);
  
  if (tripIds.length === 0) return [];
  
  const placeholders = tripIds.map(() => '?').join(',');
  const days = db.prepare(`SELECT * FROM itinerary_days WHERE trip_id IN (${placeholders}) ORDER BY day_number ASC`).all(...tripIds) as any[];

  return days.map(d => ({
    id: String(d.id),
    dayNumber: d.day_number,
    title: d.title,
    timeSlot: d.time_slot,
    area: d.area,
    notes: d.notes,
    safetyNote: d.safety_note,
  })).sort((a, b) => a.dayNumber - b.dayNumber);
}

export async function listAlerts(destination?: string) {
  const normalized = destination?.trim();
  let query = "SELECT * FROM safety_alerts ORDER BY id ASC";
  let params: any[] = [];
  
  if (normalized) {
    query = "SELECT * FROM safety_alerts WHERE city LIKE ? COLLATE NOCASE ORDER BY id ASC";
    params = [normalized];
  }
  
  const alerts = db.prepare(query).all(...params) as any[];
  
  alerts.sort((a, b) => {
    const sevScore = (sev: string) => sev === 'high' ? 1 : sev === 'medium' ? 2 : 3;
    const scoreA = sevScore(a.severity);
    const scoreB = sevScore(b.severity);
    if (scoreA !== scoreB) return scoreA - scoreB;
    return String(a.id).localeCompare(String(b.id));
  });

  return alerts.map(a => ({
    id: String(a.id),
    city: a.city,
    title: a.title,
    severity: a.severity as "low" | "medium" | "high",
    details: a.details,
  }));
}

export async function listTrustedServices(destination?: string) {
  const normalized = destination?.trim();
  let query = "SELECT * FROM trusted_services ORDER BY id ASC";
  let params: any[] = [];
  
  if (normalized) {
    query = "SELECT * FROM trusted_services WHERE city LIKE ? COLLATE NOCASE ORDER BY id ASC";
    params = [normalized];
  }
  
  const services = db.prepare(query).all(...params) as any[];
  return services.map(s => ({
    id: String(s.id),
    city: s.city,
    category: s.category,
    name: s.name,
    notes: s.notes,
  }));
}

export async function getDashboardData(userId: string) {
  const trips = await listTrips(userId);
  const currentTrip = trips[0];
  const currentDestination = currentTrip?.destination;

  const alerts = await listAlerts(currentDestination);
  const services = await listTrustedServices(currentDestination);
  const itinerary = currentTrip ? await listItineraryStops(userId, currentTrip.id) : [];

  return {
    stats: {
      tripsPlanned: trips.length,
      safetyAlerts: alerts.length,
      trustedServices: services.length,
      nextDestination: currentDestination ?? "Choose a destination",
    },
    trips,
    itinerary,
    alerts,
    services,
  };
}

export async function createTrip(input: CreateTripInput) {
  const result = db.prepare(`
    INSERT INTO trips (user_id, destination, duration_days, interests, budget, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(
    input.userId,
    input.destination,
    input.durationDays,
    input.interests,
    input.budget,
    new Date().toISOString()
  );
  
  const tripId = String(result.lastInsertRowid);
  const tripStops = buildPersonalizedItinerary(input);

  if (tripStops.length > 0) {
    const insertStmt = db.prepare(`
      INSERT INTO itinerary_days (trip_id, day_number, time_slot, title, area, notes, safety_note)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    tripStops.forEach(stop => {
      insertStmt.run(
        tripId,
        stop.dayNumber,
        stop.timeSlot,
        stop.title,
        stop.area,
        stop.notes,
        stop.safetyNote
      );
    });
  }

  await ensureDestinationData(input.destination);
  return tripId;
}

async function ensureDestinationData(destination: string) {
  const { count: alertCount } = db.prepare("SELECT COUNT(*) as count FROM safety_alerts WHERE city LIKE ? COLLATE NOCASE").get(destination) as any;

  if (alertCount === 0) {
    const insertAlert = db.prepare("INSERT INTO safety_alerts (city, title, severity, details) VALUES (?, ?, ?, ?)");
    insertAlert.run(destination, "Crowded transit zone caution", "medium", `Keep valuables zipped and avoid accepting unofficial transit help in ${destination}.`);
    insertAlert.run(destination, "Tour seller pressure", "low", `Compare prices before accepting attraction bundles or last-minute transport offers in ${destination}.`);
  }

  const { count: serviceCount } = db.prepare("SELECT COUNT(*) as count FROM trusted_services WHERE city LIKE ? COLLATE NOCASE").get(destination) as any;

  if (serviceCount === 0) {
    const insertService = db.prepare("INSERT INTO trusted_services (city, category, name, notes) VALUES (?, ?, ?, ?)");
    insertService.run(destination, "Stay", `${destination} Central Hotel`, "Selected for transit access, verified reviews, and 24-hour desk coverage.");
    insertService.run(destination, "Guide", `${destination} Local Walks`, "Small-group orientation walk that helps first-time visitors understand neighborhood safety patterns.");
  }
}

function buildPersonalizedItinerary(input: CreateTripInput) {
  const profile = findDestinationProfile(input.destination);
  const normalizedInterests = normalizeInterests(input.interests);
  const rankedTemplates = rankTemplates(profile, normalizedInterests);
  const selected = pickTemplates(rankedTemplates, input.durationDays * 2);
  const timeSlots: Array<"Morning" | "Afternoon" | "Evening"> = ["Morning", "Afternoon", "Evening"];

  return selected.map((template, index) => {
    const dayNumber = Math.floor(index / 2) + 1;
    const slotIndex = index % 2 === 0 ? 0 : template.preferredTime === "Evening" ? 2 : 1;
    const budgetAdjustment = buildBudgetAdjustment(input.budget, normalizedInterests);
    const preferenceSummary = buildPreferenceSummary(normalizedInterests, template.tags);

    return {
      dayNumber,
      timeSlot: template.preferredTime ?? timeSlots[slotIndex],
      title: template.title,
      area: template.area,
      notes: `${template.notes} ${preferenceSummary}${budgetAdjustment}`,
      safetyNote: template.safetyNote,
    };
  });
}

function findDestinationProfile(destination: string) {
  const normalized = destination.toLowerCase().trim();
  return (
    destinationProfiles.find((profile) =>
      profile.aliases.some((alias) => normalized.includes(alias)),
    ) ?? buildFallbackProfile(destination)
  );
}

function buildFallbackProfile(destination: string): DestinationProfile {
  return {
    aliases: [destination.toLowerCase()],
    fallbackArea: `${destination} central district`,
    safetyDefaults: [
      `Keep transport and return-route details confirmed before moving between neighborhoods in ${destination}.`,
      `Avoid accepting unsolicited tours or ticket help in crowded visitor areas of ${destination}.`,
    ],
    templates: [
      {
        area: `${destination} historic quarter`,
        title: `${destination} heritage orientation walk`,
        notes: "A first-day route anchored around landmarks and easy walking connections.",
        safetyNote: `Stay alert for crowded attraction approaches and unofficial guide offers in ${destination}.`,
        tags: ["history", "culture", "photography"],
        preferredTime: "Morning",
      },
      {
        area: `${destination} food district`,
        title: `${destination} local food trail`,
        notes: "A focused meal-centered route built around highly walkable dining stops.",
        safetyNote: `Choose busy food vendors and avoid carrying large bags through dense market lanes in ${destination}.`,
        tags: ["food", "markets", "local"],
        preferredTime: "Evening",
      },
      {
        area: `${destination} arts zone`,
        title: `${destination} creative neighborhood circuit`,
        notes: "A flexible half-day for galleries, cafes, and lighter exploration pace.",
        safetyNote: `Use main streets after dark and keep phone battery available for navigation in ${destination}.`,
        tags: ["art", "design", "cafes", "local"],
        preferredTime: "Afternoon",
      },
      {
        area: `${destination} riverfront`,
        title: `${destination} scenic unwind`,
        notes: "Balances the trip with open-air walking, photos, and a slower evening rhythm.",
        safetyNote: `Prefer well-lit paths and keep return transport options ready after sunset in ${destination}.`,
        tags: ["photography", "slow travel", "romance"],
        preferredTime: "Evening",
      },
    ],
  };
}

function normalizeInterests(interests: string) {
  const raw = interests
    .split(",")
    .flatMap((item) => item.toLowerCase().split(/\s+/))
    .map((item) => item.trim())
    .filter(Boolean);

  const expanded = raw.flatMap(expandInterestKeyword);
  return Array.from(new Set(expanded.length ? expanded : ["culture", "food", "local"]));
}

function expandInterestKeyword(keyword: string) {
  const map: Record<string, string[]> = {
    food: ["food", "markets", "local"],
    cafe: ["cafes", "local"],
    cafes: ["cafes", "local"],
    coffee: ["cafes"],
    architecture: ["architecture", "photography", "history"],
    history: ["history", "culture"],
    museum: ["museums", "art", "history"],
    museums: ["museums", "art", "history"],
    art: ["art", "design", "photography"],
    shopping: ["shopping", "markets", "city walks"],
    nightlife: ["nightlife", "food", "city walks"],
    temple: ["temples", "history", "culture"],
    temples: ["temples", "history", "culture"],
    local: ["local", "slow travel"],
    photography: ["photography", "architecture", "art"],
    family: ["family", "parks", "museums"],
    design: ["design", "art", "shopping"],
    nature: ["parks", "slow travel", "photography"],
    romantic: ["romance", "photography", "cafes"],
    romance: ["romance", "photography", "cafes"],
  };
  return map[keyword] ?? [keyword];
}

function rankTemplates(profile: DestinationProfile, interests: string[]) {
  return [...profile.templates].sort((left, right) => {
    const leftScore = computeTemplateScore(left, interests);
    const rightScore = computeTemplateScore(right, interests);
    return rightScore - leftScore;
  });
}

function computeTemplateScore(template: StopTemplate, interests: string[]) {
  const matches = template.tags.filter((tag) => interests.includes(tag)).length;
  const broadBoost = template.tags.some((tag) => ["culture", "food", "local", "history"].includes(tag)) ? 1 : 0;
  return matches * 4 + broadBoost;
}

function pickTemplates(templates: StopTemplate[], needed: number) {
  const selected: StopTemplate[] = [];
  let cursor = 0;
  while (selected.length < needed) {
    selected.push(templates[cursor % templates.length]);
    cursor += 1;
  }
  return selected;
}

function buildPreferenceSummary(interests: string[], tags: string[]) {
  const matched = tags.filter((tag) => interests.includes(tag)).slice(0, 2);
  if (!matched.length) {
    return "This stop keeps the itinerary varied without sending you across the city unnecessarily.";
  }
  return `Chosen because it lines up well with your interest in ${matched.join(" and ")}.`;
}

function buildBudgetAdjustment(budget: string, interests: string[]) {
  if (budget === "budget") {
    return " The route favors walkable clusters and lower-friction stops to keep transport and entry costs down.";
  }
  if (budget === "premium") {
    return " The plan leaves space for higher-comfort dining, booked experiences, or upgraded stays nearby.";
  }
  if (interests.includes("food")) {
    return " It also keeps enough flexibility for spontaneous meal stops without overpacking the schedule.";
  }
  return " It is paced to balance variety with realistic movement between neighborhoods.";
}
