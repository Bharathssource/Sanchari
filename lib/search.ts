import { Trip } from "@/types/trip";
import { Destination } from "@/types/destination";
import { allTrips } from "@/data/trips";
import { destinationsData } from "@/data/destinations";

function normalizeString(str: string): string {
  return str.toLowerCase().replace(/[^a-z0-9]/g, "");
}

export function searchTrips(query: string, customTrips?: Trip[]): Trip[] {
  if (!query || query.trim().length === 0) return [];

  const rawTokens = query.toLowerCase().trim().split(/\s+/);
  const normalizedTokens = rawTokens.map(normalizeString).filter(Boolean);
  const tripsPool = customTrips && customTrips.length > 0 ? customTrips : allTrips;

  return tripsPool.filter((trip) => {
    const searchableText = [
      trip.title,
      trip.location,
      trip.region,
      trip.adventureType,
      trip.duration,
      trip.category === "one-day"
        ? `one day 1 day 24 hours day trip ${trip.isSpiritual ? "spiritual temple darshan pilgrimage holy sacred" : ""}`
        : trip.category === "sunrise"
        ? "sunrise trek overnight night trek dawn morning cloud bed summit"
        : trip.category === "three-day"
        ? "three day 3 day 3 days 2 nights multi-day getaway"
        : "two day 2 days 2d 1n weekend getaway camping stay homestay",
      trip.description,
      ...(trip.highlights || []),
      ...(trip.pickup || []),
      ...(trip.itinerary?.map((i) => `${i.title} ${i.description}`) || []),
    ].join(" ").toLowerCase();

    const normalizedSearchableText = normalizeString(searchableText);

    return normalizedTokens.every((token) => {
      // 1. Direct match
      if (normalizedSearchableText.includes(token)) return true;

      // 2. Specific domain synonyms
      if (token === "spiritual" || token === "pilgrimage") {
        return trip.isSpiritual === true || trip.subCategory === "spiritual" || searchableText.includes("spiritual");
      }
      if (token === "temple") {
        return trip.isSpiritual === true || searchableText.includes("temple");
      }
      if (token === "sunrise" || token === "dawn") {
        return trip.category === "sunrise" || trip.isSunrise || searchableText.includes("sunrise");
      }
      if ((token === "trek" || token === "trekking") && searchableText.includes("trek")) return true;
      if ((token === "camp" || token === "camping") && searchableText.includes("camp")) return true;
      if ((token === "beach" || token === "sea") && searchableText.includes("beach")) return true;
      if ((token === "waterfall" || token === "falls") && (searchableText.includes("waterfall") || searchableText.includes("falls"))) return true;

      // 3. Word-level prefix/stem matching (requires min 4 chars to avoid false positives)
      if (token.length >= 4) {
        const words = searchableText.split(/\s+/).map(normalizeString).filter((w) => w.length >= 4);
        return words.some((normWord) => {
          if (normWord.startsWith(token) || token.startsWith(normWord)) return true;
          return normWord.slice(0, 4) === token.slice(0, 4);
        });
      }

      return false;
    });
  });
}

export function searchDestinations(query: string): Destination[] {
  if (!query || query.trim().length === 0) return [];

  const rawTokens = query.toLowerCase().trim().split(/\s+/);
  const normalizedTokens = rawTokens.map(normalizeString).filter(Boolean);

  return destinationsData.filter((dest) => {
    const searchableText = [
      dest.title,
      dest.location,
      dest.state,
      dest.region,
      dest.description,
      dest.longDescription,
      ...(dest.highlights || []),
      ...(dest.thingsToDo?.map((t) => `${t.title} ${t.description}`) || []),
    ].join(" ").toLowerCase();

    const normalizedSearchableText = normalizeString(searchableText);

    return normalizedTokens.every((token) => {
      return (
        normalizedSearchableText.includes(token) ||
        searchableText.split(/\s+/).some((w) => normalizeString(w).includes(token))
      );
    });
  });
}

export interface SearchAllResult {
  trips: Trip[];
  destinations: Destination[];
  categories: { title: string; subtitle: string; href: string }[];
}

export function searchAll(query: string): SearchAllResult {
  const q = query.toLowerCase().trim();
  if (!q) return { trips: [], destinations: [], categories: [] };

  const trips = searchTrips(q);
  const destinations = searchDestinations(q);

  const availableCategories = [
    { title: "One Day Trips", subtitle: "Quick Escapes & Day Treks", href: "/one-day-trips", keywords: ["one day", "1 day", "day trek", "quick", "falls", "coracle"] },
    { title: "Spiritual One Day Trips", subtitle: "Sacred Temple Heritage Tours", href: "/one-day-trips", keywords: ["spiritual", "temple", "darshan", "pilgrimage", "kotilingeshwara", "lepakshi", "melukote"] },
    { title: "Two Day Trips", subtitle: "Weekend Camping & Mountain Trails", href: "/two-day-trips", keywords: ["two day", "2 day", "2d", "1 night", "weekend", "camping"] },
    { title: "Three Day Trips", subtitle: "Extended Expeditions", href: "/three-day-trips", keywords: ["three day", "3 day", "3 days", "2 nights", "long weekend", "dandeli", "gokarna", "dudhsagar"] },
    { title: "Sunrise Treks", subtitle: "Cloud Bed Mountain Summits", href: "/sunrise-treks", keywords: ["sunrise", "cloud", "trek", "mountain", "nandi", "skandagiri", "savandurga", "makalidurga", "kunti betta"] },
    { title: "Upcoming Departures", subtitle: "Guaranteed Weekend Slots", href: "/upcoming", keywords: ["upcoming", "departure", "weekend", "schedule"] },
    { title: "Iconic Destinations", subtitle: "Explore South Indian Regions", href: "/destinations", keywords: ["destinations", "karnataka", "kerala", "places"] },
  ];

  const matchedCategories = availableCategories.filter((c) =>
    c.title.toLowerCase().includes(q) || c.keywords.some((kw) => kw.includes(q) || q.includes(kw))
  );

  return {
    trips: trips.slice(0, 5),
    destinations: destinations.slice(0, 3),
    categories: matchedCategories.slice(0, 3),
  };
}
