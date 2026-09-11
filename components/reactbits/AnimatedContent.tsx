"use client";

import { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface AnimatedContentProps {
  children: ReactNode;
  distance?: number;
  direction?: "vertical" | "horizontal";
  reverse?: boolean;
  duration?: number;
  delay?: number;
  scale?: number;
  animateScale?: boolean;
  className?: string;
}

export default function AnimatedContent({
  children,
  distance = 15,
  direction = "vertical",
  reverse = false,
  duration = 0.8,
  delay = 0.1,
  scale = 1.025,
  animateScale = false,
  className = "",
}: AnimatedContentProps) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  const offset = reverse ? -distance : distance;
  const initialTransform =
    direction === "vertical" ? { y: offset, x: 0 } : { x: offset, y: 0 };

  return (
    <motion.div
      initial={{
        opacity: 0,
        ...initialTransform,
        scale: animateScale ? scale : 1,
      }}
      animate={{
        opacity: 1,
        x: 0,
        y: 0,
        scale: 1,
      }}
      transition={{
        duration,
        delay,
        ease: [0.16, 1, 0.3, 1], // Cinematic luxury ease-out
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
