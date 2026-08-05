"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export interface User {
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
}

export interface Booking {
  id: string;
  tripId: string;
  tripTitle: string;
  tripImage: string;
  location: string;
  date: string;
  travelers: number;
  totalAmount: number;
  pickupPoint: string;
  status: "Confirmed" | "Completed" | "Cancelled";
  bookedAt: string;
}

interface AuthContextType {
  user: User | null;
  isLoggedIn: boolean;
  login: (email: string, name?: string) => void;
  signup: (name: string, email: string, phone: string) => void;
  logout: () => void;
  bookings: Booking[];
  addBooking: (booking: Omit<Booking, "id" | "bookedAt" | "status">) => Booking;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      const savedUser = localStorage.getItem("sanchari_user");
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [bookings, setBookings] = useState<Booking[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const savedBookings = localStorage.getItem("sanchari_user_bookings");
      if (savedBookings) {
        return JSON.parse(savedBookings);
      }
      return [
        {
          id: "SCH-894201",
          tripId: "skandagiri-sunrise",
          tripTitle: "Skandagiri Sunrise Trek & Cloud Bed",
          tripImage: "/images/hero/hero-sunrise.jpg",
          location: "Chikkaballapur, KA",
          date: "Sat, 15 Aug 2026",
          travelers: 2,
          totalAmount: 2598,
          pickupPoint: "Indiranagar (Swamy Vivekananda Metro)",
          status: "Confirmed",
          bookedAt: new Date().toLocaleDateString(),
        },
      ];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem("sanchari_user", JSON.stringify(user));
      } else {
        localStorage.removeItem("sanchari_user");
      }
      localStorage.setItem("sanchari_user_bookings", JSON.stringify(bookings));
    } catch (e) {
      console.error("Failed to save auth session", e);
    }
  }, [user, bookings]);

  const login = (email: string, name?: string) => {
    const userName = name || email.split("@")[0].replace(".", " ");
    const formattedName = userName.charAt(0).toUpperCase() + userName.slice(1);
    const newUser: User = {
      name: formattedName,
      email: email,
      avatar: "/images/reviews/user-1.jpg",
    };
    setUser(newUser);
  };

  const signup = (name: string, email: string, phone: string) => {
    const newUser: User = {
      name,
      email,
      phone,
      avatar: "/images/reviews/user-1.jpg",
    };
    setUser(newUser);
  };

  const logout = () => {
    setUser(null);
  };

  const addBooking = (bookingData: Omit<Booking, "id" | "bookedAt" | "status">) => {
    const newBooking: Booking = {
      ...bookingData,
      id: `SCH-${Math.floor(100000 + Math.random() * 900000)}`,
      status: "Confirmed",
      bookedAt: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
    };

    setBookings((prev) => [newBooking, ...prev]);
    return newBooking;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoggedIn: !!user,
        login,
        signup,
        logout,
        bookings,
        addBooking,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
