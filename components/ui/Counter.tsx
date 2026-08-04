"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";

interface CounterProps {
  value: string;
  className?: string;
}

export default function Counter({ value, className = "" }: CounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });
  const [displayValue, setDisplayValue] = useState("0");

  useEffect(() => {
    if (!isInView) return;

    // Check if value is numeric or has non-numeric characters (e.g. 500+, 4.8★)
    const numericPart = parseFloat(value.replace(/[^0-9.]/g, ""));
    const isDecimal = value.includes(".");
    const suffix = value.replace(/[0-9.]/g, "");

    if (isNaN(numericPart)) {
      requestAnimationFrame(() => setDisplayValue(value));
      return;
    }

    let start = 0;
    const duration = 1500; // ms
    const steps = 60;
    const increment = numericPart / steps;
    const stepDuration = duration / steps;

    const timer = setInterval(() => {
      start += increment;
      if (start >= numericPart) {
        setDisplayValue(isDecimal ? numericPart.toFixed(1) + suffix : Math.floor(numericPart) + suffix);
        clearInterval(timer);
      } else {
        setDisplayValue(isDecimal ? start.toFixed(1) + suffix : Math.floor(start) + suffix);
      }
    }, stepDuration);

    return () => clearInterval(timer);
  }, [isInView, value]);

  return <span ref={ref} className={className}>{displayValue}</span>;
}
