"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { Trip } from "@/types/trip";

interface WishlistContextType {
  wishlist: Trip[];
  addToWishlist: (trip: Trip) => void;
  removeFromWishlist: (tripId: string) => void;
  toggleWishlist: (trip: Trip) => void;
  isWishlisted: (tripId: string) => boolean;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [wishlist, setWishlist] = useState<Trip[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("sanchari_wishlist");
      if (saved) {
        setWishlist(JSON.parse(saved));
      }
    } catch (e) {
      console.error("Failed to load wishlist from localStorage", e);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem("sanchari_wishlist", JSON.stringify(wishlist));
    } catch (e) {
      console.error("Failed to save wishlist to localStorage", e);
    }
  }, [wishlist, isLoaded]);

  const addToWishlist = (trip: Trip) => {
    setWishlist((prev) => {
      if (prev.some((t) => t.id === trip.id)) return prev;
      return [...prev, trip];
    });
  };

  const removeFromWishlist = (tripId: string) => {
    setWishlist((prev) => prev.filter((t) => t.id !== tripId));
  };

  const toggleWishlist = (trip: Trip) => {
    setWishlist((prev) => {
      const exists = prev.some((t) => t.id === trip.id);
      if (exists) {
        return prev.filter((t) => t.id !== trip.id);
      } else {
        return [...prev, trip];
      }
    });
  };

  const isWishlisted = (tripId: string) => {
    return wishlist.some((t) => t.id === tripId);
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        addToWishlist,
        removeFromWishlist,
        toggleWishlist,
        isWishlisted,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }
  return context;
}
