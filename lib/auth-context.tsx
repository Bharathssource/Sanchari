"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { supabase, isSupabaseClientConfigured } from "@/lib/supabase";

export interface User {
  id?: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  role?: string;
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
  isLoaded: boolean;
  login: (email: string, name?: string, phone?: string, avatar?: string) => void;
  signup: (name: string, email: string, phone?: string, avatar?: string) => void;
  setSession: (user: User, token?: string) => void;
  logout: () => void;
  bookings: Booking[];
  addBooking: (booking: Omit<Booking, "id" | "bookedAt" | "status">) => Booking;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const savedUser = localStorage.getItem("sanchari_user");
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      }
      const savedBookings = localStorage.getItem("sanchari_user_bookings");
      if (savedBookings) {
        setBookings(JSON.parse(savedBookings));
      } else {
        const defaultBookings: Booking[] = [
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
            bookedAt: "Aug 10, 2026",
          },
        ];
        setBookings(defaultBookings);
        localStorage.setItem("sanchari_user_bookings", JSON.stringify(defaultBookings));
      }
    } catch (e) {
      console.error("Failed to load auth session", e);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseClientConfigured()) return;

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        const supaUser = session.user;
        const fullName =
          supaUser.user_metadata?.full_name ||
          supaUser.user_metadata?.name ||
          supaUser.email?.split("@")[0] ||
          "Traveler";
        const formattedName = fullName.charAt(0).toUpperCase() + fullName.slice(1);
        const loggedInUser: User = {
          id: supaUser.id,
          name: formattedName,
          email: supaUser.email || "",
          phone: supaUser.phone || supaUser.user_metadata?.phone,
          avatar:
            supaUser.user_metadata?.avatar_url ||
            supaUser.user_metadata?.picture ||
            "/images/reviews/user-1.jpg",
          role: "USER",
        };
        setUser(loggedInUser);
        localStorage.setItem("sanchari_user", JSON.stringify(loggedInUser));
        if (session.access_token) {
          localStorage.setItem("sanchari_token", session.access_token);
        }
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        const supaUser = session.user;
        const fullName =
          supaUser.user_metadata?.full_name ||
          supaUser.user_metadata?.name ||
          supaUser.email?.split("@")[0] ||
          "Traveler";
        const formattedName = fullName.charAt(0).toUpperCase() + fullName.slice(1);
        const loggedInUser: User = {
          id: supaUser.id,
          name: formattedName,
          email: supaUser.email || "",
          phone: supaUser.phone || supaUser.user_metadata?.phone,
          avatar:
            supaUser.user_metadata?.avatar_url ||
            supaUser.user_metadata?.picture ||
            "/images/reviews/user-1.jpg",
          role: "USER",
        };
        setUser(loggedInUser);
        localStorage.setItem("sanchari_user", JSON.stringify(loggedInUser));
        if (session.access_token) {
          localStorage.setItem("sanchari_token", session.access_token);
        }
      } else if (event === "SIGNED_OUT") {
        setUser(null);
        localStorage.removeItem("sanchari_user");
        localStorage.removeItem("sanchari_token");
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    try {
      if (user) {
        localStorage.setItem("sanchari_user", JSON.stringify(user));
      } else {
        localStorage.removeItem("sanchari_user");
        localStorage.removeItem("sanchari_token");
      }
      localStorage.setItem("sanchari_user_bookings", JSON.stringify(bookings));
    } catch (e) {
      console.error("Failed to save auth session", e);
    }
  }, [user, bookings, isLoaded]);

  const setSession = (userData: User, token?: string) => {
    setUser(userData);
    if (token) {
      localStorage.setItem("sanchari_token", token);
    }
    localStorage.setItem("sanchari_user", JSON.stringify(userData));
  };

  const login = (email: string, name?: string, phone?: string, avatar?: string) => {
    const userName = name || email.split("@")[0].replace(".", " ");
    const formattedName = userName.charAt(0).toUpperCase() + userName.slice(1);
    const newUser: User = {
      name: formattedName,
      email: email,
      phone,
      avatar: avatar || "/images/reviews/user-1.jpg",
    };
    setUser(newUser);
  };

  const signup = (name: string, email: string, phone?: string, avatar?: string) => {
    const newUser: User = {
      name,
      email,
      phone,
      avatar: avatar || "/images/reviews/user-1.jpg",
    };
    setUser(newUser);
  };

  const logout = () => {
    setUser(null);
    try {
      localStorage.removeItem("sanchari_user");
      localStorage.removeItem("sanchari_token");
      if (isSupabaseClientConfigured()) {
        supabase.auth.signOut().catch(() => {});
      }
    } catch {
      // Ignored
    }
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
        isLoaded,
        login,
        signup,
        setSession,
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
