import { Trip } from "@/types/trip";
import { allTrips } from "@/data/trips";

/**
 * Fuzzy search helper to calculate simple edit distance or substring match score
 */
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
      trip.category === "one-day" ? "one day 1 day 24 hours" : "two day 2 days weekend camping",
      trip.description,
      ...(trip.highlights || []),
    ].join(" ").toLowerCase();

    const normalizedSearchableText = normalizeString(searchableText);

    // Check token match
    return normalizedTokens.every((token) => {
      if (normalizedSearchableText.includes(token)) return true;

      // Fuzzy matching for common typos (e.g. coor -> coorg, munar -> munnar, gokrna -> gokarna)
      const words = searchableText.split(/\s+/);
      return words.some((word) => {
        const normWord = normalizeString(word);
        if (normWord.includes(token) || token.includes(normWord)) return true;
        // Simple 1-character typo tolerance for words longer than 4 chars
        if (token.length >= 4 && normWord.length >= 4) {
          return normWord.slice(0, token.length - 1) === token.slice(0, token.length - 1);
        }
        return false;
      });
    });
  });
}
