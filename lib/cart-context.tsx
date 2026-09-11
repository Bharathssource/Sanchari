"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { Trip } from "@/types/trip";

export interface CartItem {
  trip: Trip;
  travelers: number;
  selectedDate: string;
  selectedPickup: string;
}

interface CartContextType {
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (tripId: string) => void;
  updateQuantity: (tripId: string, travelers: number) => void;
  clearCart: () => void;
  cartCount: number;
  totalAmount: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("sanchari_cart");
      if (saved) {
        setCart(JSON.parse(saved));
      }
    } catch (e) {
      console.error("Failed to load cart from localStorage", e);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem("sanchari_cart", JSON.stringify(cart));
    } catch (e) {
      console.error("Failed to save cart to localStorage", e);
    }
  }, [cart, isLoaded]);

  const addToCart = (newItem: CartItem) => {
    setCart((prev) => {
      const existingIndex = prev.findIndex((item) => item.trip.id === newItem.trip.id);
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].travelers += newItem.travelers;
        return updated;
      }
      return [...prev, newItem];
    });
  };

  const removeFromCart = (tripId: string) => {
    setCart((prev) => prev.filter((item) => item.trip.id !== tripId));
  };

  const updateQuantity = (tripId: string, travelers: number) => {
    setCart((prev) =>
      prev.map((item) => (item.trip.id === tripId ? { ...item, travelers: Math.max(1, travelers) } : item))
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  const cartCount = cart.reduce((total, item) => total + item.travelers, 0);
  const totalAmount = cart.reduce((total, item) => total + item.trip.price * item.travelers, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartCount,
        totalAmount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
