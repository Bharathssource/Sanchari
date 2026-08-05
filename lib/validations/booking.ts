import { z } from "zod";

export const passengerSchema = z.object({
  fullName: z.string().min(2, "Passenger full name is required."),
  age: z.number().min(1, "Valid passenger age is required.").max(120),
  gender: z.enum(["Male", "Female", "Other"]),
  phone: z.string().optional(),
  pickupPoint: z.string().optional(),
});

export const createBookingSchema = z.object({
  tripId: z.string().min(1, "Trip ID is required."),
  departureId: z.string().optional(),
  travelDate: z.string().min(1, "Travel date is required."),
  travelersCount: z.number().min(1, "At least 1 traveler is required.").max(20),
  couponCode: z.string().optional(),
  pickupLocation: z.string().optional(),
  passengers: z.array(passengerSchema).min(1, "At least 1 passenger details required."),
  specialRequests: z.string().optional(),
});

export type PassengerInput = z.infer<typeof passengerSchema>;
export type CreateBookingInput = z.infer<typeof createBookingSchema>;
