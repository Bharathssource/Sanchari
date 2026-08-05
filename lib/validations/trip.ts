import { z } from "zod";

export const tripFilterSchema = z.object({
  search: z.string().optional(),
  category: z.string().optional(),
  difficulty: z.enum(["Easy", "Moderate", "Challenging", "Hard"]).optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  region: z.string().optional(),
  sortBy: z.enum(["price_asc", "price_desc", "rating_desc", "popular"]).default("popular"),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(50).default(12),
});

export type TripFilterInput = z.infer<typeof tripFilterSchema>;
