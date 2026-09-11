"use client";

import React, { useRef, ReactNode } from "react";

interface GlareHoverProps extends React.HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  className?: string;
  glareColor?: string;
  maxOpacity?: number;
}

export default function GlareHover({
  children,
  className = "",
  glareColor = "rgba(255, 255, 255, 0.12)",
  maxOpacity = 0.15,
  ...props
}: GlareHoverProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current || !glareRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    glareRef.current.style.background = `radial-gradient(circle at ${x}% ${y}%, ${glareColor} 0%, transparent 60%)`;
  };

  const handleMouseEnter = () => {
    if (glareRef.current) {
      glareRef.current.style.opacity = `${maxOpacity}`;
    }
  };

  const handleMouseLeave = () => {
    if (glareRef.current) {
      glareRef.current.style.opacity = "0";
    }
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`relative overflow-hidden ${className}`}
      {...props}
    >
      {children}

      {/* Subtle Luxury Sheen Overlay (Direct DOM, 0 React re-renders) */}
      <div
        ref={glareRef}
        className="pointer-events-none absolute inset-0 z-30 opacity-0 transition-opacity duration-500 ease-out hidden sm:block"
      />
    </div>
  );
}
