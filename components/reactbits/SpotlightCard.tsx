"use client";
import React, { useRef, ReactNode } from "react";

interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  className?: string;
  spotlightColor?: string;
  size?: number;
}

export default function SpotlightCard({
  children,
  className = "",
  spotlightColor = "rgba(212, 175, 55, 0.09)", // Refined Sanchari gold spotlight
  size = 360,
  ...props
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current || !spotlightRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    spotlightRef.current.style.background = `radial-gradient(circle ${size}px at ${x}px ${y}px, ${spotlightColor}, transparent 80%)`;
  };

  const handleMouseEnter = () => {
    if (spotlightRef.current) {
      spotlightRef.current.style.opacity = "1";
    }
  };

  const handleMouseLeave = () => {
    if (spotlightRef.current) {
      spotlightRef.current.style.opacity = "0";
    }
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`relative overflow-hidden rounded-3xl transition-all duration-500 ease-out hover:-translate-y-1 hover:shadow-xl ${className}`}
      {...props}
    >
      {/* Dynamic Cursor-Tracking Spotlight Layer (Direct GPU/DOM style, 0 React re-renders) */}
      <div
        ref={spotlightRef}
        className="pointer-events-none absolute inset-0 z-20 opacity-0 transition-opacity duration-300 ease-out hidden sm:block"
      />

      {/* Card Content */}
      <div className="relative z-10 h-full flex flex-col">{children}</div>
    </div>
  );
}
