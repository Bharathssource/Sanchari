import { Trip } from "@/types/trip";
import { Destination } from "@/types/destination";
import { allTrips } from "@/data/trips";
import { destinationsData } from "@/data/destinations";

function normalizeString(str: string): string {
  return str.toLowerCase().replace(/[^a-z0-9]/g, "");
}

export function searchTrips(query: string): Trip[] {
  if (!query || query.trim().length === 0) return [];

  const rawTokens = query.toLowerCase().trim().split(/\s+/);
  const normalizedTokens = rawTokens.map(normalizeString).filter(Boolean);

  return allTrips.filter((trip) => {
    const searchableText = [
      trip.title,
      trip.location,
      trip.region,
      trip.adventureType,
      trip.difficulty,
      trip.category === "one-day" ? "one day 1 day 24 hours day trek" : "two day 2 days weekend getaway camping stay",
      trip.description,
      ...(trip.highlights || []),
      ...(trip.pickup || []),
      ...(trip.itinerary?.map((i) => `${i.title} ${i.description}`) || []),
      // Common search term synonyms & keywords
      "camping bonfire trek trekking waterfall sunrise hills beach cliff lake heritage temple jeep safari forest peak valley",
    ].join(" ").toLowerCase();

    const normalizedSearchableText = normalizeString(searchableText);

    return normalizedTokens.every((token) => {
      if (normalizedSearchableText.includes(token)) return true;

      // Synonym mapping
      if ((token === "trek" || token === "trekking") && searchableText.includes("trek")) return true;
      if ((token === "camp" || token === "camping") && searchableText.includes("camp")) return true;
      if ((token === "beach" || token === "sea") && (searchableText.includes("beach") || searchableText.includes("cliff"))) return true;
      if ((token === "waterfall" || token === "falls") && (searchableText.includes("waterfall") || searchableText.includes("falls"))) return true;
      if ((token === "temple" || token === "heritage") && (searchableText.includes("temple") || searchableText.includes("fort") || searchableText.includes("heritage"))) return true;

      // Typos
      const words = searchableText.split(/\s+/);
      return words.some((word) => {
        const normWord = normalizeString(word);
        if (normWord.includes(token) || token.includes(normWord)) return true;
        if (token.length >= 4 && normWord.length >= 4) {
          return normWord.slice(0, token.length - 1) === token.slice(0, token.length - 1);
        }
        return false;
      });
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
    { title: "One Day Trips", subtitle: "Quick Escapes & Day Treks", href: "/one-day-trips", keywords: ["one day", "1 day", "day trek", "quick"] },
    { title: "Two Day Trips", subtitle: "Weekend Camping & Getaways", href: "/two-day-trips", keywords: ["two day", "2 day", "weekend", "camping"] },
    { title: "Sunrise Treks", subtitle: "Cloud Bed Mountain Summits", href: "/sunrise-treks", keywords: ["sunrise", "cloud", "trek", "mountain"] },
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
